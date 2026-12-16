"""Pure math/stats helpers for outlier detection — no LLM, DB, or CSV dependencies."""

from dataclasses import dataclass
from typing import Any
import numpy as np
import pandas as pd

from src.utils.logger import Logger


@dataclass(frozen=True)
class RegressionPredictionBatch:
    data: list[dict]
    y_actual: np.ndarray
    y_predicted: np.ndarray
    residual_std: float


def compute_relative_error(abs_residuals: np.ndarray, y_actual: np.ndarray) -> np.ndarray:
    """Relative |residual|/|actual|; 0 where actual is 0 (avoids np.where divide-by-zero warning)."""
    denom = np.abs(y_actual)
    out = np.zeros_like(abs_residuals, dtype=float)
    mask = denom != 0
    out[mask] = abs_residuals[mask] / denom[mask]
    return out


def detect_outlier_records(log: Logger, target_name: str, prediction_batch: RegressionPredictionBatch, /) -> list[dict]:
    """Flags each row in prediction_batch.data as outlier or not, returns records that passed the dual gate."""
    three_sigma_threshold = 3 * prediction_batch.residual_std

    log.log(f"\n--- {target_name}: 3-Sigma & 15% relative error (outliers) ---")
    log.log(f"Residual σ           : {prediction_batch.residual_std:.6f} PSI")
    log.log(f"3σ Fault Threshold   : {three_sigma_threshold:.6f} PSI")

    residuals = prediction_batch.y_actual - prediction_batch.y_predicted
    abs_residuals = np.abs(residuals)
    relative_error = compute_relative_error(abs_residuals, prediction_batch.y_actual)
    beyond_3sigma = abs_residuals > three_sigma_threshold
    high_relative_error = relative_error > 0.2
    is_significant_outlier = beyond_3sigma & high_relative_error

    for i, row in enumerate(prediction_batch.data):
        row["residual"] = residuals[i]
        row["abs_residual"] = abs_residuals[i]
        row["Actual_Value"] = prediction_batch.y_actual[i]
        row["Predicted"] = prediction_batch.y_predicted[i]
        row["error_pct"] = relative_error[i] * 100
        row["is_outlier"] = bool(is_significant_outlier[i])

    outlier_records = [rec for rec in prediction_batch.data if rec["is_outlier"]]
    log.log(f"Records exceeding 3σ AND 15% relative error: {len(outlier_records)} (total)")
    return outlier_records


def get_past_twenty_minutes_data(data: list[dict[str, Any]], rec: dict[str, Any]) -> list[dict[str, Any]]:
    """Rows for the same device with timestamp in [rec_ts - 20 min, rec_ts). Returns [] if none."""
    rec_ts = pd.to_datetime(rec["timestamp"])
    window_start = rec_ts - pd.Timedelta(minutes=20)
    device_id = rec.get("device_id")
    filter_device = device_id not in (None, "")
    out: list[dict[str, Any]] = []
    for d in data:
        if filter_device and d.get("device_id") != device_id:
            continue
        ts = pd.to_datetime(d["timestamp"])
        if window_start <= ts < rec_ts:
            out.append(d)
    return out
