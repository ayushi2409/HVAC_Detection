from datetime import datetime
from typing import Any, Dict, List, Tuple
import pathlib
import shutil
import numpy as np
import logging

from utils.db.model_registry import update_model_status
from src.utils.utils import to_float
from sklearn.ensemble import RandomForestRegressor
from src.utils.logger import Logger, _hierarchical_output_dir
from src.utils.metrics import RegressionMetrics, compute_regression_metrics
from src.utils.data_snapshot import save_snapshot, reset_snapshots
from src.utils.training_reporter import log_weights_and_equation, process_and_log_outlier_predictions
from src.utils.fault_reporter import ModelFaultReporter
from src.utils.outlier_detector import RegressionPredictionBatch
from src.utils.model_io import (
    rf_regressor_bundle_bytes,
    load_rf_regressor_model,
    assert_model_has_targets,
    get_rf_bundle_from_cache,
)
from src.utils.db import (
    get_model_metrics,
    get_model_average_values,
    get_trained_model_id,
    insert_trained_model,
    insert_model_average_values,
    insert_model_metrics,
)
from config.paths import Paths
from config.config_reader import ConfigReader
from config.model_constants import METADATA_KEYS, METADATA_KEYS_ORDERED, MODEL_NAME, RF_REGRESSOR_PARAMS, TrainValidateMetrics

logger = logging.getLogger(__name__)


class RandomForestRegressorModel:
    """Multi-target random forest; targets and order come from config.xml (``target_config``).

    Keys listed under ``ReportVariables`` are still fetched with telemetry (via ``ConfigReader.get_variables()``)
    but excluded from ``feature_keys`` so they do not affect training, validation predictions, or SHAP.
    """

    METADATA_KEYS = METADATA_KEYS
    METADATA_KEYS_ORDERED = METADATA_KEYS_ORDERED

    def __init__(
        self,
        alert_threshold: float,
        paths: Paths,
        target_config: List[Tuple[str, str]],
        *,
        report_variable_keys: List[str] = [],
    ):
        if not target_config:
            raise ValueError("target_config must contain at least one (target_key, display_name) pair.")
        self.alert_threshold = alert_threshold
        self.target_config = target_config
        self.target_keys = [k for k, _ in target_config]
        self.TARGET_KEYS = set(self.target_keys)
        self.report_variable_keys: List[str] = list(report_variable_keys)
        self._report_keys_set = frozenset(self.report_variable_keys)
        self.models_by_target: Dict[str, RandomForestRegressor] = {k: RandomForestRegressor(**RF_REGRESSOR_PARAMS) for k in self.target_keys}
        self.feature_keys: List[str] = []
        self.model_name = MODEL_NAME
        self.paths = paths
        self.models_dir = paths.MODELS_DIR
        self.loaded_model_id: int = 0

    def _models(self) -> Dict[str, Any]:
        return self.models_by_target

    def _derive_feature_keys(self, data: List[Dict[str, Any]]) -> List[str]:
        exclude = self.METADATA_KEYS | self.TARGET_KEYS | self._report_keys_set
        return [k for k in data[0].keys() if k not in exclude]

    def _extract_features(self, data: List[Dict[str, Any]]):
        X = np.array([[row.get(k, 0.0) for k in self.feature_keys] for row in data])
        y_dict = {key: np.array([row.get(key, 0.0) for row in data]) for key in self.target_keys}
        return X, y_dict

    def train(self, training_data: List[Dict[str, Any]], run_datetime, devices: List[str]) -> tuple[TrainValidateMetrics, str | None]:
        logger.info("Training model with %d records", len(training_data))
        # reset_snapshots(self.paths.DATA_DIR, self.model_name)
        # save_snapshot(training_data, "train", self.paths.DATA_DIR, self.model_name)
        self.feature_keys = self._derive_feature_keys(training_data)
        logger.info("Derived %d feature keys from config: %s", len(self.feature_keys), self.feature_keys)
        X, y_dict = self._extract_features(training_data)
        models = self._models()

        for key in self.target_keys:
            models[key].fit(X, y_dict[key])

        log = Logger(f"train_{self.model_name}", self.model_name, run_datetime, self.paths)
        for key, display_name in self.target_config:
            log_weights_and_equation(display_name, self.feature_keys, models[key].feature_importances_, log)

        all_keys = self.feature_keys + list(self.target_keys)
        log.log(f"\n--- Training Data Average Values ---")
        for key in all_keys:
            values = np.array([row.get(key, 0.0) for row in training_data])
            log.log(f"{key:25s} : {np.mean(values):.6f}")
        # average_device_data should contain average values for all the keys.
        average_device_data = {}
        for key in all_keys:
            values = np.array([row.get(key, 0.0) for row in training_data])
            average_device_data[key] = np.mean(values)

        pred_dict = {key: models[key].predict(X) for key in self.target_keys}
        metrics_by_key = {key: compute_regression_metrics(y_dict[key], pred_dict[key]) for key in self.target_keys}

        log.log(f"\n--- Training Performance Metrics ---")
        for key, display_name in self.target_config:
            m = metrics_by_key[key]
            log.log(f"{display_name}  Std Dev (Predicted): {m['pred_std']:.6f}")
        for key, display_name in self.target_config:
            m = metrics_by_key[key]
            log.log(f"{display_name}  RMSE: {m['rmse']:.6f}")
        for key, display_name in self.target_config:
            m = metrics_by_key[key]
            log.log(f"{display_name}  Residual Std Dev: {m['residual_std']:.6f}")

        log.save()
        result: TrainValidateMetrics = {}
        should_save = True
        rejection_reason: str | None = None
        is_delta_t_model = "delta_t" in self.target_keys
        for key, display_name in self.target_config:
            p = ConfigReader.target_metric_prefix(key)
            m = metrics_by_key[key]
            avg_val = m["mean_actual"]
            std_val = m["residual_std"]
            sigma = std_val
            result[f"avg_{p}"] = avg_val
            result[f"residual_std_{p}"] = std_val
            result[f"{p}_3sigma"] = 3 * sigma
            if not (3 * sigma < 0.10 * abs(avg_val)) and not is_delta_t_model:
                should_save = False
                rejection_reason = "sigma_greater_than_accepted_criteria"
                log.log(f"3sigma is greater than 10% of mean value for target {display_name}, not saving model")
                logger.warning(
                    "Model rejected: target='%s' 3σ=%.6f >= 10%% of |mean|=%.6f (mean=%.6f, residual_std=%.6f)",
                    display_name,
                    3 * sigma,
                    0.10 * abs(avg_val),
                    avg_val,
                    std_val,
                )
            elif not (sigma < 0.20 * abs(avg_val)) and is_delta_t_model:
                should_save = False
                rejection_reason = "sigma_greater_than_accepted_criteria"
                log.log(f"sigma is greater than 20% of mean value for target {display_name}, not saving model")
                logger.warning(
                    "Model rejected: target='%s' (delta_t) σ=%.6f >= 20%% of |mean|=%.6f (mean=%.6f, residual_std=%.6f)",
                    display_name,
                    sigma,
                    0.20 * abs(avg_val),
                    avg_val,
                    std_val,
                )
        if should_save:
            saved_path = self.save_model(
                devices,
                self.paths.BASE_MODELS_DIR,
                average_device_data,
                metrics_by_key,
            )
            log.log(f"\nModel saved to {saved_path}")
            # Mirror to the main logger so the device-tagged training trail
            # has an explicit "model saved" marker without needing to open
            # the per-run training log file.
            logger.info("Model saved to %s", saved_path)

        return result, rejection_reason

    def validate(self, data: List[Dict[str, Any]], datetime) -> tuple[TrainValidateMetrics, str]:
        # save_snapshot(data, "validate", self.paths.DATA_DIR, self.model_name)
        log = Logger(f"validate_{self.model_name}", self.model_name, datetime, self.paths)
        average_baseline: Dict[str, float] | None = None
        if self.loaded_model_id != 0:
            average_baseline = get_model_average_values(self.loaded_model_id)
            if average_baseline is None:
                logger.warning(
                    "[%s] No model_average_values row for model_id=%s; LLM notes skipped.",
                    self.model_name,
                    self.loaded_model_id,
                )
        llm_notes: List[str] = []
        X, y_dict = self._extract_features(data)
        models = self._models()
        pred_dict = {key: models[key].predict(X) for key in self.target_keys}
        metrics_by_key = {key: compute_regression_metrics(y_dict[key], pred_dict[key]) for key in self.target_keys}

        for key, display_name in self.target_config:
            m = metrics_by_key[key]
            log.log(f"{display_name} Validation Error (MSE): {m['mse']}")

        log.log(f"\n--- Validation Performance Metrics ---")
        for key, display_name in self.target_config:
            m = metrics_by_key[key]
            log.log(f"{display_name} Average Error: {m['mape']:.2f}%  ({m['rmse']:.2f} PSI)")
        for key, display_name in self.target_config:
            m = metrics_by_key[key]
            log.log(f"{display_name} Model Accuracy: {100 - m['mape']:.2f}%")

        log.log(f"\n--- R-Squared (R²) ---")
        for key, display_name in self.target_config:
            m = metrics_by_key[key]
            log.log(f"{display_name}  R²: {m['r2']:.6f}")

        log.log(f"\n--- Residual Standard Deviation ---")
        for key, display_name in self.target_config:
            m = metrics_by_key[key]
            log.log(f"{display_name}  Residual Std Dev: {m['residual_std']:.6f}")

        log.log(f"\n--- Mean Values ---")
        for key, display_name in self.target_config:
            m = metrics_by_key[key]
            log.log(f"{display_name}  Mean Actual: {m['mean_actual']:.6f}   Mean Predicted: {m['mean_pred']:.6f}")

        for key, display_name in self.target_config:
            m = metrics_by_key[key]
            log.log(f"\n--- {display_name}: Actual pressure within prediction ± kσ ---")
            log.log(f"    ±1σ: {m['pct_within_1sigma']:.1f}% of points covered")
            log.log(f"    ±2σ: {m['pct_within_2sigma']:.1f}% of points covered")
            log.log(f"    ±3σ: {m['pct_within_3sigma']:.1f}% of points covered")

        if average_baseline is not None:
            for key, display_name in self.target_config:
                process_and_log_outlier_predictions(
                    log,
                    display_name,
                    data,
                    y_dict[key],
                    pred_dict[key],
                    metrics_by_key[key]["residual_std"],
                    self.paths.DATA_DIR,
                    self.feature_keys,
                    models[key],
                    average_baseline,
                    self.report_variable_keys,
                    self.loaded_model_id,
                    self.paths.CONFIG_FILE,
                )

        run_out_dir = _hierarchical_output_dir(self.paths.OUTPUT_DIR, self.model_name, datetime, self.paths)
        run_out_dir.mkdir(parents=True, exist_ok=True)

        log.save()
        result: TrainValidateMetrics = {}
        for key, _ in self.target_config:
            p = ConfigReader.target_metric_prefix(key)
            m = metrics_by_key[key]
            result[f"residual_std_{p}"] = m["residual_std"]
            result[f"avg_{p}"] = m["mean_actual"]
            result[f"{p}_3sigma"] = 3 * m["residual_std"]
        llm_summary = "\n---\n".join(llm_notes)
        return result, llm_summary

    def test(self, data: List[Dict[str, Any]], run_datetime: datetime) -> List[Dict[str, Any]]:
        if not self.feature_keys:
            raise RuntimeError("Model not loaded. Call load_model(paths) or load_model(paths, joblib_path) first.")
        if not data:
            return []
        logger.info("Testing model with %d records", len(data))
        results: List[Dict[str, Any]] = []
        models = self._models()
        row = data[0]
        X = np.array([[to_float(row.get(k)) for k in self.feature_keys]])
        item: Dict[str, Any] = {"feature_keys_used": list(self.feature_keys)}
        pred_by_key: Dict[str, float] = {}
        act_by_key: Dict[str, float] = {}
        for key in self.target_keys:
            pred_value = float(models[key].predict(X)[0])
            pred_by_key[key] = pred_value
            item[f"{key}_predicted"] = pred_value
            if key in row and row.get(key) is not None:
                actual_value = to_float(row[key])
                act_by_key[key] = actual_value
                item[f"{key}_actual"] = actual_value
                item[f"{key}_error"] = pred_value - actual_value
        results.append(item)
        log = Logger(f"test_{self.model_name}", self.model_name, run_datetime, self.paths)
        model_metrics = get_model_metrics(self.loaded_model_id)
        average_baseline = get_model_average_values(self.loaded_model_id)
        if model_metrics is None:
            logger.warning("[%s] No model_matrics row for model_id=%s; fault insertion skipped.", self.model_name, self.loaded_model_id)
        elif average_baseline is None:
            logger.warning("[%s] No model_average_values row for model_id=%s; fault insertion skipped.", self.model_name, self.loaded_model_id)
        else:
            residual_std = model_metrics["residual_std"]
            for key, display_name in self.target_config:
                if key not in act_by_key:
                    continue
                prediction_batch = RegressionPredictionBatch(
                    data, np.array([act_by_key[key]]), np.array([pred_by_key[key]]), residual_std
                )
                ModelFaultReporter(log, display_name, self.paths.CONFIG_FILE).insert_realtime_faults_to_db(
                    prediction_batch, average_baseline, self.loaded_model_id
                )
        logger.info(f"[test_{self.model_name}] predictions for {len(results)} row(s)")
        return results

    def save_model(
        self,
        devices: List[str],
        models_dir: str | pathlib.Path,
        average_device_data: Dict[str, float],
        metrics_by_key: Dict[str, RegressionMetrics] | None = None,
    ) -> str:
        label = self.paths.MODEL_LABEL
        device_id = devices[0].strip()
        out_dir = pathlib.Path(models_dir) / device_id / self.paths.DEVICE_MODE
        path = out_dir / label / f"{self.model_name}.joblib"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(
            rf_regressor_bundle_bytes(
                self.models_by_target,
                self.target_keys,
                self.feature_keys,
                self.alert_threshold,
                device_id,
                label,
                device_mode=self.paths.DEVICE_MODE,
            ),
        )
        if devices and len(devices) == 1 and devices[0].strip():
            try:
                id = insert_trained_model(
                    device_id=device_id,
                    model_path=str(path),
                    model_label=label,
                    device_mode=self.paths.DEVICE_MODE,
                )
                update_model_status(device_id)
                logger.info(
                    "[random_forest_regressor] Inserted trained_model row for device_id=%r label=%r",
                    devices[0].strip(),
                    label,
                )
                insert_model_average_values(id, average_device_data)
                if metrics_by_key:
                    insert_model_metrics(id, metrics_by_key, note=label)
            except ValueError as e:
                logger.warning("[random_forest_regressor] Skipped DB insert: %s", e)
        elif devices and len(devices) != 1:
            logger.warning("[random_forest_regressor] Skipped DB insert: need exactly one --devices value.")
        # check if confix file path are same, if not same then only copy
        if self.paths.CONFIG_FILE != out_dir / "config.xml":
            shutil.copy2(self.paths.CONFIG_FILE, out_dir / "config.xml")
        else:
            logger.debug(
                "[random_forest_regressor] Skipped config file copy: %s == %s",
                self.paths.CONFIG_FILE,
                out_dir / "config.xml",
            )
        return str(path)

    def load_model(self, paths: Paths, joblib_path: str | pathlib.Path | None = None) -> None:
        resolved = pathlib.Path(joblib_path) if joblib_path is not None else paths.MODELS_DIR / f"{self.model_name}.joblib"
        logger.info("Loading model from %s", resolved)
        bundle_id = f"{paths.DEVICE_SCOPE}_{paths.MODEL_LABEL}_{paths.DEVICE_MODE}"
        data = get_rf_bundle_from_cache(bundle_id)
        if data is None:
            data = load_rf_regressor_model(paths, self.model_name, joblib_path)
            assert_model_has_targets(self.target_keys, data["target_keys"])
        by_target = data["models_by_target"]
        self.models_by_target = {k: by_target[k] for k in self.target_keys}
        self.feature_keys = data["feature_keys"]
        self.alert_threshold = data["alert_threshold"]
        self.loaded_model_id = (
            get_trained_model_id(
                paths.DEVICE_SCOPE,
                paths.MODEL_LABEL,
                str(resolved),
            )
            or 0
        )
        if self.loaded_model_id == 0:
            logger.warning(
                "[%s] No trained_model DB row for device=%r label=%r path=%s; validate LLM baselines skipped.",
                self.model_name,
                paths.DEVICE_SCOPE,
                paths.MODEL_LABEL,
                resolved,
            )
