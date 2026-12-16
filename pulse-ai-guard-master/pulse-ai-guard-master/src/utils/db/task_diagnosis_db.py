import json
from datetime import datetime
from pathlib import Path

from psycopg2.extras import RealDictCursor

from config.config_reader import get_columns_from_config
from config.settings import ENV_DB_CONFIG
from src.utils.db.connection import connect_db, serialize_value
from src.utils.task_types import MergedTaskFields, TaskDiagnosisRow


class TaskDiagnosisRepository:
    ALWAYS_INCLUDED_COLUMNS = ("device_id", "call_for_cool", "call_for_heat")

    def find_telemetry_lookup(self, device_id: str, ts_time: datetime, /) -> dict | None:
        conn = connect_db(ENV_DB_CONFIG)
        query = (
            "SELECT id, call_for_cool, call_for_heat FROM ai_fdd.telemetry_data WHERE device_id = %s AND ts_time = %s"
        )
        try:
            cursor = conn.cursor(cursor_factory=RealDictCursor)
            cursor.execute(
                query,
                (device_id, ts_time),
            )
            row = cursor.fetchone()
            return dict(row) if row else None
        finally:
            conn.close()

    def find_scoped_telemetry_row(self, telemetry_id: int, config_file: str | Path, /) -> dict | None:
        variables = get_columns_from_config(config_file)
        columns = list(self.ALWAYS_INCLUDED_COLUMNS) + [
            c.strip() for c in variables if c and c.strip() and c.strip() not in self.ALWAYS_INCLUDED_COLUMNS
        ]
        select_clause = ", ".join(f'"{c}"' for c in columns)
        conn = connect_db(ENV_DB_CONFIG)
        try:
            cursor = conn.cursor(cursor_factory=RealDictCursor)
            cursor.execute(f"SELECT {select_clause} FROM ai_fdd.telemetry_data WHERE id = %s", (telemetry_id,))
            row = cursor.fetchone()
            return dict(row) if row else None
        finally:
            conn.close()

    def find_fault_rows(self, telemetry_id: int, device_id: str, /) -> list[dict]:
        conn = connect_db(ENV_DB_CONFIG)
        fault_row_query = """ SELECT id, parent_id, fault_type, category, severity, confidence, symptom,
            possible_causes, recommended_checks, technical_explanation, key_telemetry,
            is_resolved, created_at FROM ai_fdd.faults  WHERE telemetry_id = %s AND device_id = %s
            ORDER BY id
        """
        try:
            cursor = conn.cursor(cursor_factory=RealDictCursor)
            cursor.execute(fault_row_query, (telemetry_id, device_id))
            return [{key: serialize_value(value) for key, value in row.items()} for row in cursor.fetchall()]
        finally:
            conn.close()

    def insert_task(self, device_id: str, telemetry_id: int, merged_fields: MergedTaskFields, /) -> TaskDiagnosisRow:
        conn = connect_db(ENV_DB_CONFIG)
        insert_task_query = """INSERT INTO ai_fdd.tasks
            (device_id, telemetry_id, symptoms, recommendation_checks, possible_cause, technical_explanation,
            key_telemetry, category, fault_type) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING id, device_id, telemetry_id, symptoms, recommendation_checks, possible_cause,
            technical_explanation, key_telemetry, created_at, category, fault_type, note
        """
        try:
            cursor = conn.cursor(cursor_factory=RealDictCursor)
            cursor.execute(
                insert_task_query,
                (
                    device_id,
                    telemetry_id,
                    merged_fields.symptoms,
                    list(merged_fields.recommendation_checks) or None,
                    list(merged_fields.possible_cause) or None,
                    merged_fields.technical_explanation,
                    json.dumps(merged_fields.key_telemetry) if merged_fields.key_telemetry else None,
                    merged_fields.category,
                    merged_fields.fault_type,
                ),
            )
            row = cursor.fetchone()
            if row is None:
                raise RuntimeError("INSERT INTO ai_fdd.tasks did not return a row")
            conn.commit()
            return TaskDiagnosisRow(
                int(row["id"]),
                str(row["device_id"]),
                int(row["telemetry_id"]),
                row["symptoms"],
                tuple(row["recommendation_checks"] or ()),
                tuple(row["possible_cause"] or ()),
                row["technical_explanation"],
                row["key_telemetry"] if isinstance(row["key_telemetry"], dict) else None,
                row["created_at"],
                row["category"],
                row["fault_type"],
                row["note"],
            )
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()
