"""Regression metrics for model training and validation."""

import numpy as np
from sklearn.metrics import r2_score
from typing import Dict, TypedDict


class RegressionMetrics(TypedDict):
    """Single source of truth for metric keys returned by compute_regression_metrics."""
    mse: float
    rmse: float
    residual_std: float
    mape: float
    r2: float
    mean_actual: float
    mean_pred: float
    pred_std: float
    pct_within_1sigma: float
    pct_within_2sigma: float
    pct_within_3sigma: float


class StoredModelMetrics(TypedDict):
    """Metrics loaded from ai_fdd.model_matrics for a trained model."""
    r2: float
    rmse: float
    residual_std: float
    mean_actual: float
    mean_pred: float
    pred_std: float
    sigma: float


def compute_regression_metrics(
    y_true: np.ndarray,
    y_pred: np.ndarray,
    eps: float = 1e-10,
) -> RegressionMetrics:
    """
    Compute regression metrics for a single target (y_true vs y_pred).

    Returns a dict with: mse, rmse, residual_std, mape, r2, mean_actual,
    mean_pred, pred_std, and sigma coverage (pct_within_1sigma, 2sigma, 3sigma).
    """
    residuals = y_true - y_pred
    residual_std = float(np.std(residuals))
    mse = float(np.mean(residuals ** 2))
    rmse = float(np.sqrt(mse))
    mape = float(np.mean(np.abs(residuals / (y_true + eps))) * 100)
    r2 = float(r2_score(y_true, y_pred))
    mean_actual = float(np.mean(y_true))
    mean_pred = float(np.mean(y_pred))
    pred_std = float(np.std(y_pred))

    abs_residuals = np.abs(residuals)
    sigma = residual_std if residual_std > 0 else 1e-10
    pct_within_1sigma = float(100 * np.mean(abs_residuals <= 1 * sigma))
    pct_within_2sigma = float(100 * np.mean(abs_residuals <= 2 * sigma))
    pct_within_3sigma = float(100 * np.mean(abs_residuals <= 3 * sigma))

    return {
        "mse": mse,
        "rmse": rmse,
        "residual_std": residual_std,
        "mape": mape,
        "r2": r2,
        "mean_actual": mean_actual,
        "mean_pred": mean_pred,
        "pred_std": pred_std,
        "pct_within_1sigma": pct_within_1sigma,
        "pct_within_2sigma": pct_within_2sigma,
        "pct_within_3sigma": pct_within_3sigma,
    }
