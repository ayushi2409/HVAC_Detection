import argparse
import logging
from datetime import datetime
from typing import Any, Dict, List

import pandas as pd

from config.config_reader import ConfigReader
from config.paths import Paths
from src.analysis_csv import append_analysis_row
from src.data_formatter import format_telemetry_rows
from src.telemetry import load_data, build_telemetry, process_records

from config.model_constants import MODEL_NAME
from .random_forest_regressor import RandomForestRegressorModel

logger = logging.getLogger(__name__)


def _model_target_config(paths: Paths) -> list[tuple[str, str]]:
    reader = ConfigReader(paths.CONFIG_FILE)
    keys = reader.get_target_keys()
    return [(k, reader.format_target_display_name(k)) for k in keys]


def _report_variable_keys(paths: Paths) -> list[str]:
    return ConfigReader(paths.CONFIG_FILE).get_report_variable_keys()


def available_models() -> List[str]:
    return [MODEL_NAME]


def create_model(model_name: str, threshold: float, paths: Paths) -> RandomForestRegressorModel:
    return RandomForestRegressorModel(
        alert_threshold=threshold,
        paths=paths,
        target_config=_model_target_config(paths),
        report_variable_keys=_report_variable_keys(paths),
    )


def _label_sort_key(label: str) -> tuple[int, int | str]:
    if label.endswith("d") and label[:-1].isdigit():
        return (0, int(label[:-1]))
    return (1, label)


def _available_model_paths(model_name: str, devices: List[str] | None, data_paths: Paths) -> Dict[str, Paths]:
    device_models_dir = data_paths.BASE_MODELS_DIR / data_paths.DEVICE_SCOPE / data_paths.DEVICE_MODE
    if not device_models_dir.exists():
        return {}

    available: Dict[str, Paths] = {}
    for label_dir in sorted(device_models_dir.iterdir(), key=lambda item: _label_sort_key(item.name)):
        if not label_dir.is_dir():
            continue
        model_file = label_dir / f"{model_name}.joblib"
        if not model_file.exists():
            continue
        available[label_dir.name] = Paths.initialize(devices=devices, model_label=label_dir.name, device_mode=data_paths.DEVICE_MODE)
    return available


_SPLIT_PATH_MAP = {
    "train": "TRAIN_DATA_FILE",
    "validate": "VALIDATE_DATA_FILE",
    "test": "TEST_DATA_FILE",
}


def execute_train(args: argparse.Namespace, run_datetime: datetime, paths: Paths) -> str | None:
    model_name = args.model
    threshold = args.threshold
    devices = args.devices
    logger.info(f"[train] model={model_name}  threshold={threshold}  devices={devices}")

    split_path = str(paths.TRAIN_DATA_FILE)
    records = load_data(split_path, paths)
    logger.info("[train] Loaded %d records from %s", len(records), split_path)

    telemetry = build_telemetry(paths)
    processed = process_records(records, telemetry)
    logger.info(f"[train] Telemetry done  |  records={len(processed)}")

    model = create_model(model_name, threshold, paths)
    assert isinstance(model, RandomForestRegressorModel)
    train_result, rejection_reason = model.train(processed, run_datetime, devices)

    append_analysis_row(paths, "train", len(processed), train_result)
    logger.info("[train] Complete — output written to outputs/")
    return rejection_reason


def execute(
    args: argparse.Namespace,
    run_datetime: datetime,
    paths: Paths,
    *,
    inline_raw_records: List[Dict[str, Any]] | None = None,
    joblib_path: str | None = None,
):
    command = args.command
    if command == "train":
        execute_train(args, run_datetime, paths)
        return None

    model_name = args.model
    threshold = args.threshold
    devices = args.devices
    logger.info(f"[{command}] model={model_name}  threshold={threshold}  devices={devices}")

    if inline_raw_records is not None:
        if command != "test":
            raise ValueError("inline_raw_records is only supported for command 'test'")
        if not inline_raw_records:
            records = []
        else:
            records = format_telemetry_rows(pd.DataFrame([dict(row) for row in inline_raw_records]))
        logger.info("[%s] Loaded %d record(s) from inline payload", command, len(records))
    else:
        attr = _SPLIT_PATH_MAP.get(command)
        if attr is None:
            raise ValueError(f"Unknown command '{command}'. Expected one of {list(_SPLIT_PATH_MAP)}")
        split_path = str(getattr(paths, attr))
        records = load_data(split_path, paths)
        logger.info("[%s] Loaded %d records from %s", command, len(records), split_path)

    telemetry = build_telemetry(paths)
    processed = process_records(records, telemetry)

    logger.info(f"[{command}] Telemetry done  |  records={len(processed)}")

    if command == "validate":
        models_by_label = _available_model_paths(model_name, devices, paths)
        if not models_by_label:
            device_dir = paths.BASE_MODELS_DIR / paths.DEVICE_SCOPE / paths.DEVICE_MODE
            raise FileNotFoundError(f"No trained {model_name} models found for device scope '{paths.DEVICE_SCOPE}' mode '{paths.DEVICE_MODE}' under {device_dir}.")

        logger.info("[validate] Found model labels: %s", ", ".join(models_by_label.keys()))
        for model_label, model_paths in models_by_label.items():
            model = create_model(model_name, threshold, model_paths)
            model.load_model(model_paths)
            logger.info("[validate] Loaded trained %s model for label=%s", model_name, model_label)
            ret = model.validate(processed, run_datetime)
            if isinstance(ret, tuple) and len(ret) == 2:
                validation_result, llm_summary = ret
                if not isinstance(validation_result, dict):
                    validation_result = {}
            else:
                validation_result = ret if isinstance(ret, dict) else {}
                llm_summary = None
            append_analysis_row(
                paths,
                label=f"validate:{model_label}",
                n_records=len(processed),
                metrics=validation_result,
                llm_summary=llm_summary,
            )
    elif command == "test":
        results = []
        model = create_model(model_name, threshold, paths)
        models_by_label = _available_model_paths(model_name, devices, paths)

        if not models_by_label:
            device_dir = paths.BASE_MODELS_DIR / paths.DEVICE_SCOPE / paths.DEVICE_MODE
            logger.warning(f"No trained {model_name} models found for device scope '{paths.DEVICE_SCOPE}' mode '{paths.DEVICE_MODE}' under {device_dir}.")
            raise FileNotFoundError(f"No trained {model_name} models found for device scope '{paths.DEVICE_SCOPE}' mode '{paths.DEVICE_MODE}' under {device_dir}.")

        model.load_model(paths, joblib_path)
        test_out = model.test(processed, run_datetime)
        logger.info("[%s] Complete — output written to outputs/", command)
        results.append(test_out)
        return results
    else:
        raise ValueError(f"Unknown command '{command}'")
    logger.info("[%s] Complete — output written to outputs/", command)
    return None
