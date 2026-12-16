"""
Repository layer for Fault Accuracy Dashboard.
All queries target ai_fdd.faults; raw psycopg2 following the faults_data.py pattern.
"""

import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))

from psycopg2.extras import RealDictCursor
from config.settings import ENV_DB_CONFIG, PROD_DB_CONFIG
from src.utils.db.connection import connect_db

_DB_CONFIGS = {"staging": ENV_DB_CONFIG, "production": PROD_DB_CONFIG}


def _connect(env: str = "staging"):
    return connect_db(_DB_CONFIGS.get(env, ENV_DB_CONFIG))


# Only count production-quality, actionable fault rows (not QA noise/testing or Normal Operation).
_FAULT_SCOPE = """ fault_type IS DISTINCT FROM 'Normal Operation'"""


def _date_clauses(date_from: str, date_to: str, params: dict) -> str:
    """Returns extra SQL AND clauses for date range and populates params."""
    clauses = []
    if date_from and date_from.strip():
        clauses.append("created_at >= %(date_from)s")
        params["date_from"] = date_from.strip()
    if date_to and date_to.strip():
        clauses.append("created_at < (%(date_to)s::date + INTERVAL '1 day')")
        params["date_to"] = date_to.strip()
    return (" AND " + " AND ".join(clauses)) if clauses else ""


def fetch_all_devices(date_from: str = "", date_to: str = "", env: str = "staging") -> list[dict]:
    """All devices by total fault count. Optionally filtered by fault date range."""
    params: dict = {}
    date_sql = _date_clauses(date_from, date_to, params)
    sql = f"""
        SELECT
            device_id,
            COUNT(id)                                                              AS total_faults,
            COUNT(id) FILTER (WHERE is_reviewed = true)                            AS reviewed,
            COUNT(id) FILTER (WHERE is_reviewed = true AND is_correct = true)      AS correct_faults,
            COUNT(id) FILTER (WHERE is_reviewed = true AND is_correct = false)     AS false_positives,
            COUNT(id) FILTER (WHERE is_reviewed = false)                           AS pending_review,
            CASE
                WHEN COUNT(id) FILTER (WHERE is_reviewed = true) = 0 THEN NULL
                ELSE ROUND(
                    COUNT(id) FILTER (WHERE is_reviewed = true AND is_correct = true)::numeric
                    / COUNT(id) FILTER (WHERE is_reviewed = true) * 100, 1
                )
            END AS accuracy_pct
        FROM ai_fdd.faults
        WHERE device_id IS NOT NULL
          AND {_FAULT_SCOPE}
          {date_sql}
        GROUP BY device_id
        ORDER BY total_faults DESC
    """
    try:
        conn = _connect(env)
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute(sql, params)
        rows = [dict(r) for r in cur.fetchall()]
        cur.close()
        conn.close()
        return rows
    except Exception as e:
        print(f"[ACCURACY DB ERROR] fetch_all_devices: {e}")
        return []


def fetch_device_summary(device_id: str, date_from: str = "", date_to: str = "", env: str = "staging") -> dict | None:
    """Accuracy metrics for a single device, optionally filtered by fault date range."""
    params: dict = {"device_id": device_id}
    date_sql = _date_clauses(date_from, date_to, params)
    sql = f"""
        SELECT
            device_id,
            COUNT(id)                                                              AS total_faults,
            COUNT(id) FILTER (WHERE is_reviewed = true)                            AS reviewed,
            COUNT(id) FILTER (WHERE is_reviewed = true AND is_correct = true)      AS correct_faults,
            COUNT(id) FILTER (WHERE is_reviewed = true AND is_correct = false)     AS false_positives,
            COUNT(id) FILTER (WHERE is_reviewed = false)                           AS pending_review,
            CASE
                WHEN COUNT(id) FILTER (WHERE is_reviewed = true) = 0 THEN NULL
                ELSE ROUND(
                    COUNT(id) FILTER (WHERE is_reviewed = true AND is_correct = true)::numeric
                    / COUNT(id) FILTER (WHERE is_reviewed = true) * 100, 1
                )
            END AS accuracy_pct
        FROM ai_fdd.faults
        WHERE device_id = %(device_id)s
          AND {_FAULT_SCOPE}
          {date_sql}
        GROUP BY device_id
    """
    try:
        conn = _connect(env)
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute(sql, params)
        row = cur.fetchone()
        cur.close()
        conn.close()
        return dict(row) if row else None
    except Exception as e:
        print(f"[ACCURACY DB ERROR] fetch_device_summary: {e}")
        return None


def fetch_recent_feedback(device_id: str, date_from: str = "", date_to: str = "", limit: int = 10, env: str = "staging") -> list[dict]:
    """Last N reviewed faults with technician feedback, optionally filtered by date."""
    params: dict = {"device_id": device_id, "limit": limit}
    date_sql = _date_clauses(date_from, date_to, params)
    sql = f"""
        SELECT
            id,
            created_at,
            fault_type,
            category,
            severity,
            symptom,
            is_correct,
            feedback,
            is_resolved
        FROM ai_fdd.faults
        WHERE
            device_id = %(device_id)s
            AND {_FAULT_SCOPE}
            AND is_reviewed = true
            AND feedback IS NOT NULL
            AND feedback <> ''
            {date_sql}
        ORDER BY created_at DESC
        LIMIT %(limit)s
    """
    try:
        conn = _connect(env)
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute(sql, params)
        rows = []
        for r in cur.fetchall():
            d = dict(r)
            d["created_at"] = str(d["created_at"])
            rows.append(d)
        cur.close()
        conn.close()
        return rows
    except Exception as e:
        print(f"[ACCURACY DB ERROR] fetch_recent_feedback: {e}")
        return []
