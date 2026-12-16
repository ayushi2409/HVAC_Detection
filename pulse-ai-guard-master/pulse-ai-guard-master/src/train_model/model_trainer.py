from __future__ import annotations

import os
import sys
import logging

from pathlib import Path

_ROOT = Path(__file__).resolve().parents[2]
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

from argparse import Namespace
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass
from datetime import date, datetime, timedelta

from config.config_reader import ConfigReader
from config.logging_config import bind_device_id
from config.paths import Paths, SUPPORTED_MODEL_LABELS
from config.model_constants import MODEL_NAME, MODEL_LABEL, MODEL_THRESHOLD, RETRAIN_INTERVAL_DAYS
from scripts.db_to_parquet import prepare_and_fetch_data
from src.main import _parse_run_datetime
from src.models.model_manager import execute, execute_train
from src.utils.db import (
    get_all_device_ids,
    get_recently_trained_device_ids,
    allocate_training_attempt_id,
    start_training_attempt,
    finish_training_attempt,
    log_skipped_training_attempt,
)
from src.utils.file_ops import run_split_or_copy, save_data_configs
from config.logging_config import setup_logging

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class BulkSlidingWindowSummary:
    window_index: int
    device_id: str
    train: dict[str, str]
    validate_days: list[dict[str, str]]


class ModelTrainer:
    def __init__(
        self,
        *,
        device_ids: list[str] | None = None,
        model_labels: list[str] = [MODEL_LABEL],
        model_name: str = MODEL_NAME,
        threshold: float = MODEL_THRESHOLD,
    ) -> None:
        self._explicit_device_ids = device_ids
        self.model_labels = model_labels
        self.model_name = model_name
        self.threshold = threshold

    def fetch_devices_to_train(self) -> list[str]:
        if self._explicit_device_ids is not None:
            return list(self._explicit_device_ids)

        return get_all_device_ids()

    def partition_labels_by_recency(
        self, device_ids: list[str], device_mode: str, attempt_id: int
    ) -> dict[str, list[str]]:
        recently_trained_device_ids_by_label = {
            model_label: get_recently_trained_device_ids(model_label, device_mode, RETRAIN_INTERVAL_DAYS)
            for model_label in self.model_labels
        }

        labels_to_train_by_device: dict[str, list[str]] = {}
        skipped_device_count = 0
        for device_id in device_ids:
            labels_to_train = []
            for model_label in self.model_labels:
                if device_id in recently_trained_device_ids_by_label[model_label]:
                    log_skipped_training_attempt(device_id, model_label, attempt_id, device_mode=device_mode)
                else:
                    labels_to_train.append(model_label)

            if labels_to_train:
                labels_to_train_by_device[device_id] = labels_to_train
            else:
                skipped_device_count += 1

        if skipped_device_count:
            logger.info(
                "Skipping active retraining for %d device(s) already trained within the last %d day(s) | mode=%s | labels=%s",
                skipped_device_count,
                RETRAIN_INTERVAL_DAYS,
                device_mode,
                ",".join(self.model_labels),
            )

        return labels_to_train_by_device

    def train_models(self) -> dict[str, dict]:
        devices = self.fetch_devices_to_train()
        if not devices:
            return {}

        attempt_id = allocate_training_attempt_id()

        if self._explicit_device_ids is not None:
            labels_to_train_by_device = {device_id: list(self.model_labels) for device_id in devices}
        else:
            device_mode = ConfigReader(Paths.MODE_CONFIG_FILE).get_device_mode().value
            labels_to_train_by_device = self.partition_labels_by_recency(devices, device_mode, attempt_id)

        devices_to_train = [device_id for device_id in devices if labels_to_train_by_device.get(device_id)]
        if not devices_to_train:
            return {}

        worker_count = resolve_max_workers(len(devices_to_train))
        results: dict[str, dict] = {}

        logger.info(
            "Dispatching training for %d device(s) across %d worker thread(s) | attempt_id=%s",
            len(devices_to_train),
            worker_count,
            attempt_id,
        )

        with ThreadPoolExecutor(max_workers=worker_count) as executor:
            future_by_device = {
                executor.submit(
                    self.train_models_for_device, device_id, attempt_id, labels_to_train_by_device[device_id]
                ): device_id
                for device_id in devices_to_train
            }
            for future in as_completed(future_by_device):
                device_id = future_by_device[future]
                try:
                    results[device_id] = future.result()
                except Exception as exc:
                    with bind_device_id(device_id):
                        logger.exception("Training lifecycle crashed for device %s: %s", device_id, exc)
                    results[device_id] = {
                        "device_id": device_id,
                        "labels": {},
                        "status": "error",
                        "details": str(exc),
                    }

        return results

    def train_models_for_device(self, device_id: str, attempt_id: int, model_labels: list[str]) -> dict:
        with bind_device_id(device_id):
            logger.info(
                "Start training for device: %s | labels=%s | model=%s | threshold=%s",
                device_id,
                ",".join(model_labels),
                self.model_name,
                self.threshold,
            )
            label_results: dict[str, dict[str, str]] = {}
            statuses: list[str] = []

            for model_label in model_labels:
                result = self.train_model_for_device_label(device_id, model_label, attempt_id=attempt_id)
                label_results[model_label] = result
                statuses.append(result["status"])

            overall_status = "trained"
            if statuses and all(status == "no_data" for status in statuses):
                overall_status = "no_data"
            elif any(status == "error" for status in statuses):
                overall_status = "partial_error" if any(status == "trained" for status in statuses) else "error"
            elif any(status == "no_data" for status in statuses):
                overall_status = "partial_no_data"

            logger.info(
                "Finished training lifecycle for device: %s | overall_status=%s | per_label=%s",
                device_id,
                overall_status,
                {label: result["status"] for label, result in label_results.items()},
            )

            return {
                "device_id": device_id,
                "labels": label_results,
                "status": overall_status,
            }

    def train_model_for_device_label(
        self,
        device_id: str,
        model_label: str,
        *,
        attempt_id: int,
        date_window: tuple[date, date] | None = None,
    ) -> dict:
        with bind_device_id(device_id):
            if date_window is not None:
                start_day, end_day = date_window
            else:
                start_day, end_day = get_training_window(model_label)

            logger.info(
                "[label=%s] Training window resolved: %s -> %s",
                model_label,
                start_day.isoformat(),
                end_day.isoformat(),
            )

            device_mode = ConfigReader(Paths.MODE_CONFIG_FILE).get_device_mode()
            logger.info("[label=%s] Device mode: %s", model_label, device_mode)

            training_log_id = start_training_attempt(device_id, model_label, attempt_id, device_mode=str(device_mode))

            paths = Paths.initialize(
                device_id=device_id,
                model_label=model_label,
                start_date=start_day.isoformat(),
                end_date=end_day.isoformat(),
                device_mode=device_mode,
            )
            save_data_configs(
                Namespace(
                    start=start_day.isoformat(),
                    end=end_day.isoformat(),
                    devices=[device_id],
                ),
                paths,
            )

            logger.info("[label=%s] Fetching telemetry from database", model_label)
            try:
                has_data, fetch_failure_reason = prepare_and_fetch_data(
                    start_day.isoformat(),
                    end_day.isoformat(),
                    paths,
                    [device_id],
                    for_api=True,
                )
            except Exception as exc:
                logger.exception(
                    "[label=%s] Telemetry fetch failed: %s",
                    model_label,
                    exc,
                )
                finish_training_attempt(training_log_id, "failed", failure_reason="unexpected_error")
                return {
                    "device_id": device_id,
                    "label": model_label,
                    "status": "error",
                    "start_date": start_day.isoformat(),
                    "end_date": end_day.isoformat(),
                    "details": str(exc),
                }

            if not has_data:
                logger.warning(
                    "[label=%s] No usable telemetry rows for window %s -> %s; skipping training (reason=%s)",
                    model_label,
                    start_day.isoformat(),
                    end_day.isoformat(),
                    fetch_failure_reason,
                )
                finish_training_attempt(training_log_id, "failed", failure_reason=fetch_failure_reason)
                return {
                    "device_id": device_id,
                    "label": model_label,
                    "status": "no_data",
                    "start_date": start_day.isoformat(),
                    "end_date": end_day.isoformat(),
                    "details": fetch_failure_reason,
                }

            logger.info("[label=%s] Preparing training parquet split", model_label)
            run_split_or_copy(
                Namespace(split=False, no_split_copy="train", split_ratio=[60, 20, 20]),
                paths,
            )

            run_datetime = datetime.now().replace(microsecond=0).isoformat()
            train_args = Namespace(
                command="train",
                model=self.model_name,
                threshold=self.threshold,
                data=str(paths.TRAIN_DATA_FILE),
                run_datetime=run_datetime,
                devices=[device_id],
                model_label=model_label,
            )

            logger.info(
                "[label=%s] Starting model fit (model=%s, threshold=%s, run_datetime=%s)",
                model_label,
                self.model_name,
                self.threshold,
                run_datetime,
            )
            try:
                rejection_reason = execute_train(train_args, _parse_run_datetime(train_args.run_datetime), paths)
            except Exception as exc:
                logger.exception(
                    "[label=%s] Model training failed: %s",
                    model_label,
                    exc,
                )
                finish_training_attempt(training_log_id, "failed", failure_reason="unexpected_error")
                return {
                    "device_id": device_id,
                    "label": model_label,
                    "status": "error",
                    "start_date": start_day.isoformat(),
                    "end_date": end_day.isoformat(),
                    "run_datetime": run_datetime,
                    "details": str(exc),
                }

            if rejection_reason is not None:
                logger.warning(
                    "[label=%s] Model not saved (reason=%s)",
                    model_label,
                    rejection_reason,
                )
                finish_training_attempt(training_log_id, "failed", failure_reason=rejection_reason)
                return {
                    "device_id": device_id,
                    "label": model_label,
                    "status": "error",
                    "start_date": start_day.isoformat(),
                    "end_date": end_day.isoformat(),
                    "run_datetime": run_datetime,
                    "details": rejection_reason,
                }

            logger.info(
                "[label=%s] Model trained successfully (train_parquet=%s)",
                model_label,
                paths.TRAIN_DATA_FILE,
            )
            finish_training_attempt(training_log_id, "success")
            return {
                "device_id": device_id,
                "label": model_label,
                "status": "trained",
                "start_date": start_day.isoformat(),
                "end_date": end_day.isoformat(),
                "run_datetime": run_datetime,
                "train_parquet": str(paths.TRAIN_DATA_FILE),
            }

    def validate_model_for_device_label(
        self,
        device_id: str,
        model_label: str,
        start_day: date,
        end_day: date,
    ) -> dict:
        with bind_device_id(device_id):
            logger.info(
                "[label=%s] Start validation | window=%s -> %s",
                model_label,
                start_day.isoformat(),
                end_day.isoformat(),
            )
            device_mode = ConfigReader(Paths.MODE_CONFIG_FILE).get_device_mode()
            paths = Paths.initialize(
                device_id=device_id,
                model_label=model_label,
                start_date=start_day.isoformat(),
                end_date=end_day.isoformat(),
                device_mode=device_mode,
            )
            save_data_configs(
                Namespace(
                    start=start_day.isoformat(),
                    end=end_day.isoformat(),
                    devices=[device_id],
                ),
                paths,
            )

            logger.info("[label=%s] Fetching telemetry for validation", model_label)
            try:
                has_data, _fetch_failure_reason = prepare_and_fetch_data(
                    start_day.isoformat(),
                    end_day.isoformat(),
                    paths,
                    [device_id],
                    for_api=True,
                )
            except Exception as exc:
                logger.exception(
                    "[label=%s] Validation telemetry fetch failed: %s",
                    model_label,
                    exc,
                )
                return {
                    "device_id": device_id,
                    "label": model_label,
                    "status": "error",
                    "start_date": start_day.isoformat(),
                    "end_date": end_day.isoformat(),
                    "details": str(exc),
                }

            if not has_data:
                logger.warning(
                    "[label=%s] No validation data for %s -> %s; skipping",
                    model_label,
                    start_day.isoformat(),
                    end_day.isoformat(),
                )
                return {
                    "device_id": device_id,
                    "label": model_label,
                    "status": "no_data",
                    "start_date": start_day.isoformat(),
                    "end_date": end_day.isoformat(),
                }

            logger.info("[label=%s] Preparing validation parquet", model_label)
            run_split_or_copy(
                Namespace(split=False, no_split_copy="validate", split_ratio=[60, 20, 20]),
                paths,
            )

            run_datetime = datetime.now().replace(microsecond=0).isoformat()
            validate_args = Namespace(
                command="validate",
                model=self.model_name,
                threshold=self.threshold,
                data=str(paths.VALIDATE_DATA_FILE),
                run_datetime=run_datetime,
                devices=[device_id],
                model_label=model_label,
            )

            logger.info("[label=%s] Running validation (run_datetime=%s)", model_label, run_datetime)
            try:
                execute(validate_args, _parse_run_datetime(validate_args.run_datetime), paths)
            except Exception as exc:
                logger.exception(
                    "[label=%s] Validation execution failed: %s",
                    model_label,
                    exc,
                )
                return {
                    "device_id": device_id,
                    "label": model_label,
                    "status": "error",
                    "start_date": start_day.isoformat(),
                    "end_date": end_day.isoformat(),
                    "run_datetime": run_datetime,
                    "details": str(exc),
                }

            logger.info("[label=%s] Validation completed", model_label)
            return {
                "device_id": device_id,
                "label": model_label,
                "status": "validated",
                "start_date": start_day.isoformat(),
                "end_date": end_day.isoformat(),
                "run_datetime": run_datetime,
                "validate_parquet": str(paths.VALIDATE_DATA_FILE),
            }

    def run_bulk_sliding_windows(
        self,
        *,
        train_start: date,
        train_duration_days: int,
        val_duration_days: int,
        num_windows: int,
        devices: list[str] | None = None,
    ) -> list[BulkSlidingWindowSummary]:
        device_list = devices if devices is not None else self._explicit_device_ids
        if not device_list:
            raise ValueError(
                "run_bulk_sliding_windows requires a non-empty `devices` list "
                "or ModelTrainer(..., device_ids=[...]).",
            )

        training_label = f"{train_duration_days}d"
        if training_label not in SUPPORTED_MODEL_LABELS:
            supported = ", ".join(sorted(SUPPORTED_MODEL_LABELS, key=lambda label: int(label[:-1])))
            raise ValueError(
                f"Training span implies model label {training_label!r}, which is not supported. "
                f"Supported labels: {supported}. Adjust TRAIN_DURATION_DAYS or extend SUPPORTED_MODEL_LABELS.",
            )

        summaries: list[BulkSlidingWindowSummary] = []
        current_train_start = train_start

        for window_idx in range(num_windows):
            train_end = current_train_start + timedelta(days=train_duration_days - 1)
            date_window = (current_train_start, train_end)

            for device_id in device_list:
                print(
                    f"\n{'='*70}\n"
                    f"WINDOW {window_idx + 1}/{num_windows}: device={device_id} "
                    f"TRAIN {current_train_start.isoformat()} → {train_end.isoformat()}\n"
                    f"{'='*70}",
                )
                train_result = self.train_model_for_device_label(
                    device_id,
                    training_label,
                    attempt_id=allocate_training_attempt_id(),
                    date_window=date_window,
                )

                val_results: list[dict[str, str]] = []
                print(f"\n>>> Starting {val_duration_days}-day validation loop for {device_id}...")
                for day_offset in range(1, val_duration_days + 1):
                    val_day = train_end + timedelta(days=day_offset)
                    print(
                        f"\n--- [Window {window_idx + 1}] {device_id} validate day {day_offset}: {val_day.isoformat()} ---"
                    )
                    val_results.append(
                        self.validate_model_for_device_label(device_id, training_label, val_day, val_day),
                    )

                summaries.append(
                    BulkSlidingWindowSummary(
                        window_index=window_idx + 1,
                        device_id=device_id,
                        train=train_result,
                        validate_days=val_results,
                    ),
                )

            current_train_start += timedelta(days=val_duration_days)

        return summaries


def get_training_window(model_label: str) -> tuple[date, date]:
    if not (model_label.endswith("d") and model_label[:-1].isdigit()):
        raise ValueError(f"model label must look like '15d', got {model_label!r}")

    n_days = int(model_label[:-1])
    end_day = date.today() - timedelta(days=1)
    start_day = end_day - timedelta(days=n_days - 1)
    return start_day, end_day


def resolve_max_workers(device_count: int) -> int:
    cpu_total = os.cpu_count() or 1
    return max(1, min(device_count, cpu_total, 8))


if __name__ == "__main__":
    time_stamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    mode = ConfigReader(Paths.MODE_CONFIG_FILE).get_device_mode().value

    setup_logging(f"{mode}_training_{time_stamp}.log")
    logger.info("Model trainer script started")
    model_trainer = ModelTrainer()
    results = model_trainer.train_models()
    logger.info(
        "Model trainer script finished | total_devices=%d | summary=%s",
        len(results),
        {dev: r.get("status") for dev, r in results.items()},
    )
