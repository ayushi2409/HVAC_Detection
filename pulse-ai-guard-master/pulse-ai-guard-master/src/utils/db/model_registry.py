import logging
import os
import re
from datetime import date, datetime, time, timedelta
from typing import Any

import psycopg2
import psycopg2.extras
from config.settings import ENV_DB_CONFIG
from src.utils.db.connection import connect_db, serialize_value

logger = logging.getLogger(__name__)

MODEL_REGISTRY_SELECT_COLUMNS = (
    "id, device_id, model_path, status, start_date, end_date, " "created_at, owner, label, valid_till, mode"
)


def get_model_registry_for_device_and_mode(device_id: str, label: str, *, device_mode: str | None = None) -> list[dict]:
    if not device_id or not isinstance(device_id, str):
        return []
    owner = (os.environ.get("USER") or "").strip()
    label_val = (label or "").strip()
    mode_filter = ""
    params: list[Any] = [device_id.strip(), label_val, owner]
    if device_mode is not None and str(device_mode).strip():
        mode_filter = " AND mode = %s::ai_fdd.model_mode"
        params.append(str(device_mode).strip())
    query = f"SELECT {MODEL_REGISTRY_SELECT_COLUMNS} FROM ai_fdd.trained_model WHERE device_id = %s AND label = %s AND owner = %s{mode_filter} ORDER BY created_at DESC"
    rows = []
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cursor.execute(query, params)
        for row in cursor.fetchall():
            rows.append({k: serialize_value(v) for k, v in row.items()})
    finally:
        conn.close()
    return rows


def get_training_date_range(model_label: str) -> tuple[datetime, datetime]:
    label_match = re.fullmatch(r"(\d+)d", (model_label or "").strip(), flags=re.IGNORECASE)
    if not label_match:
        raise ValueError(f"model label must look like '15d', got {model_label!r}")
    num_days = int(label_match.group(1))
    end_day = date.today() - timedelta(days=1)
    start_day = end_day - timedelta(days=num_days)
    start_ts = datetime.combine(start_day, time.min)
    end_ts = datetime.combine(end_day, time(23, 59, 59))
    return start_ts, end_ts


def insert_trained_model(device_id: str, model_path: str, model_label: str, *, device_mode: str) -> int:
    mode_val = (device_mode or "idle").strip().lower()
    if mode_val not in ("cool", "heat", "idle"):
        raise ValueError(f"insert_trained_model: device_mode must be cool, heat, or idle, got {device_mode!r}")
    start_ts, end_ts = get_training_date_range(model_label)
    owner_val = os.environ.get("TRAINED_MODEL_OWNER") or os.environ.get("USER")
    query = """ INSERT INTO ai_fdd.trained_model (device_id, model_path, start_date, end_date, status, label, owner, mode ) VALUES 
    (%s, %s, %s, %s, %s, %s, %s, %s::ai_fdd.model_mode) RETURNING id; """.strip()
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(
            query, (device_id, model_path, start_ts, end_ts, "trained", model_label.strip(), owner_val, mode_val)
        )
        row = cursor.fetchone()
        if row is None:
            raise RuntimeError("insert_trained_model: INSERT returned no id (RETURNING id missing or failed)")
        new_id = int(row[0])
        conn.commit()
        return new_id
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def update_model_status(device_id: str) -> None:
    query = "UPDATE ai_fdd.devices SET model_active = %s WHERE device_id = %s"
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, ("true", device_id))
        conn.commit()
    finally:
        conn.close()


def allocate_training_attempt_id() -> int:
    query = "SELECT nextval('logs.training_logs_attempt_id_seq');"
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query)
        row = cursor.fetchone()
        conn.commit()
        if row is None:
            raise RuntimeError("allocate_training_attempt_id: nextval() returned no row")
        return int(row[0])
    finally:
        conn.close()


def start_training_attempt(device_id: str, label: str, attempt_id: int, *, device_mode: str) -> int | None:
    query = """
            INSERT INTO logs.training_logs (attempt_id, device_id, label, mode)
            VALUES (%s, %s, %s, %s)
            RETURNING id;
            """.strip()
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, (attempt_id, device_id, label, device_mode))
        row = cursor.fetchone()
        conn.commit()
        return int(row[0]) if row else None
    except Exception:
        conn.rollback()
        logger.warning(
            "start_training_attempt: failed to record attempt for device_id=%r label=%r",
            device_id,
            label,
            exc_info=True,
        )
        return None
    finally:
        conn.close()


def finish_training_attempt(training_log_id: int | None, status: str, *, failure_reason: str | None = None) -> None:
    if training_log_id is None:
        return
    query = """
            UPDATE logs.training_logs
            SET status = %s::logs.training_status, failure_reason = %s
            WHERE id = %s;
            """.strip()
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, (status, failure_reason, training_log_id))
        conn.commit()
    except Exception:
        conn.rollback()
        logger.warning(
            "finish_training_attempt: failed to update training_log_id=%r to status=%r",
            training_log_id,
            status,
            exc_info=True,
        )
    finally:
        conn.close()


def log_skipped_training_attempt(device_id: str, label: str, attempt_id: int, *, device_mode: str) -> None:
    query = """
            INSERT INTO logs.training_logs (attempt_id, device_id, label, mode, status)
            VALUES (%s, %s, %s, %s, %s::logs.training_status);
            """.strip()
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, (attempt_id, device_id, label, device_mode, "success"))
        conn.commit()
    except Exception:
        conn.rollback()
        logger.warning(
            "log_skipped_training_attempt: failed to record skip for device_id=%r label=%r",
            device_id,
            label,
            exc_info=True,
        )
    finally:
        conn.close()


def get_recently_trained_device_ids(model_label: str, device_mode: str, within_days: int) -> set[str]:
    label_val = (model_label or "").strip()
    mode_val = (device_mode or "").strip().lower()
    cutoff_ts = datetime.now() - timedelta(days=within_days)
    query = "SELECT DISTINCT device_id FROM ai_fdd.trained_model WHERE label = %s AND mode = %s::ai_fdd.model_mode AND created_at >= %s"
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, (label_val, mode_val, cutoff_ts))
        return {row[0].strip() for row in cursor.fetchall() if row[0]}
    finally:
        conn.close()


def get_trained_model_id(device_id: str, model_label: str, model_path: str) -> int | None:
    if not device_id or not model_label or not model_path:
        return None
    query = "SELECT id FROM ai_fdd.trained_model WHERE device_id = %s AND label = %s AND model_path = %s ORDER BY created_at DESC LIMIT 1"
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, (device_id.strip(), model_label.strip(), model_path))
        row = cursor.fetchone()
        return int(row[0]) if row else None
    finally:
        conn.close()
