"""DB operations for model training metrics and average values."""

import ast
import json
from typing import Dict

import psycopg2
from config.settings import ENV_DB_CONFIG
from src.utils.db.connection import connect_db
from src.utils.metrics import RegressionMetrics, StoredModelMetrics
from src.utils.utils import to_float


def insert_model_metrics(
    model_id: int,
    metrics_by_key: Dict[str, RegressionMetrics],
    *,
    note: str | None = None,
) -> None:
    """Insert training regression metrics into ai_fdd.model_matrics (one row per target)."""
    if not metrics_by_key:
        return
    query = """
        INSERT INTO ai_fdd.model_matrics (
            model_id, r_squared, rmse, sigma, residual_std,
            actual_mean, predicted_mean, predicted_std, note
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        for metric in metrics_by_key.values():
            sigma = float(metric["residual_std"])
            cursor.execute(
                query,
                (
                    model_id,
                    float(metric["r2"]),
                    float(metric["rmse"]),
                    sigma,
                    sigma,
                    float(metric["mean_actual"]),
                    float(metric["mean_pred"]),
                    float(metric["pred_std"]),
                    note,
                ),
            )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def get_model_metrics(model_id: int) -> StoredModelMetrics | None:
    """Load the latest training metrics row for a trained_model (highest id)."""
    query = """
        SELECT r_squared, rmse, sigma, residual_std,
               actual_mean, predicted_mean, predicted_std
        FROM ai_fdd.model_matrics
        WHERE model_id = %s
        ORDER BY id DESC
        LIMIT 1
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, (model_id,))
        row = cursor.fetchone()
        if not row:
            return None
        r_squared, rmse, sigma, residual_std, actual_mean, predicted_mean, predicted_std = row
        return {
            "r2": to_float(r_squared),
            "rmse": to_float(rmse),
            "residual_std": to_float(residual_std),
            "mean_actual": to_float(actual_mean),
            "mean_pred": to_float(predicted_mean),
            "pred_std": to_float(predicted_std),
            "sigma": to_float(sigma),
        }
    finally:
        conn.close()


def parse_average_values(raw: dict | str | None) -> Dict[str, float] | None:
    if raw is None:
        return None
    if isinstance(raw, dict):
        return {str(k): float(v) for k, v in raw.items()}
    if not isinstance(raw, str):
        return None
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        try:
            parsed = ast.literal_eval(raw)
        except (SyntaxError, ValueError):
            return None
    if not isinstance(parsed, dict):
        return None
    out: Dict[str, float] = {}
    for k, v in parsed.items():
        try:
            out[str(k)] = float(v)
        except (TypeError, ValueError):
            continue
    return out or None


def insert_model_average_values(model_id: int, average_device_data: Dict[str, float]) -> None:
    query = "INSERT INTO ai_fdd.model_average_values (model_id, average_values) VALUES (%s, %s)"
    params = (model_id, json.dumps(average_device_data))
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, params)
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def get_model_average_values(model_id: int) -> Dict[str, float] | None:
    """Load training baseline averages for a trained_model row; newest row if multiple."""
    query = """
        SELECT average_values FROM ai_fdd.model_average_values
        WHERE model_id = %s
        ORDER BY created_at DESC
        LIMIT 1
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, (model_id,))
        row = cursor.fetchone()
        if not row:
            return None
        return parse_average_values(row[0])
    finally:
        conn.close()
