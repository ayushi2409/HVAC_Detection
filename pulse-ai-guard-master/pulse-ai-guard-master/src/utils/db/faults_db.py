"""DB operations for fault records and model predictions."""

import json
from dataclasses import dataclass
from datetime import datetime
from typing import Sequence

import psycopg2
from psycopg2.extras import RealDictCursor
from utils.types import RecentFault
from config.settings import ENV_DB_CONFIG
from src.utils.db.connection import connect_db, serialize_value

from src.llm_model.types import KeyTelemetry, LLMCallMetadata, LLMDiagnosisResult, LLMExplanation
from src.common_types import SensorFault


@dataclass(frozen=True)
class LatestFaultSummary:
    id: int
    telemetry_id: int
    device_id: str
    created_at: datetime
    last_seen_at: datetime
    fault_type: str
    is_resolved: bool


@dataclass(frozen=True)
class StoredFaultRow:
    fault_type: str
    parent_id: int
    category: str | None
    severity: str | None
    confidence: str | None
    symptom: str | None
    possible_causes: tuple[str, ...] | None
    recommended_checks: tuple[str, ...] | None
    technical_explanation: str
    key_telemetry: KeyTelemetry | None
    created_at: datetime
    feedback: str | None


def _is_faulty_fault_type(fault_type: str) -> bool:
    return bool(fault_type.strip() and fault_type.strip() != "Normal Operation")


def _derive_display_severity(severity: str | None, confidence: str | None) -> str:
    """Maps the LLM's severity + confidence to the coarser display_severity shown to operators.

    - Critical severity is always critical.
    - Warning is critical at high/very high confidence, otherwise moderate.
    - Watch/Advisory is moderate at high/very high confidence, otherwise general.
    - Anything else (including missing/unrecognized values) is general.
    """
    high_confidence = {"high", "very high"}
    severity_norm = (severity or "").strip().lower()
    confidence_norm = (confidence or "").strip().lower()

    if severity_norm == "critical":
        return "critical"
    if severity_norm == "warning":
        return "critical" if confidence_norm in high_confidence else "moderate"
    if severity_norm in ("watch", "advisory"):
        return "moderate" if confidence_norm in high_confidence else "general"
    return "general"


def _stored_row_to_explanation(row: StoredFaultRow) -> LLMExplanation:
    return LLMExplanation(
        fault_type=row.fault_type,
        parent_id=row.parent_id,
        is_faulty=_is_faulty_fault_type(row.fault_type),
        technical_explanation=row.technical_explanation,
        fault_category=row.category,
        severity=row.severity,
        confidence=row.confidence,
        symptom_summary=row.symptom,
        possible_causes=row.possible_causes,
        recommended_checks=row.recommended_checks,
        key_telemetry=row.key_telemetry,
    )


def _stored_rows_to_diagnosis(rows: Sequence[StoredFaultRow]) -> LLMDiagnosisResult:
    return LLMDiagnosisResult(
        faults=[_stored_row_to_explanation(row) for row in rows],
    )


def _parse_stored_fault_row(row: dict[str, object]) -> StoredFaultRow:
    created_at = row["created_at"]
    if not isinstance(created_at, datetime):
        created_at = datetime.fromisoformat(str(created_at))

    possible_causes = row.get("possible_causes")
    recommended_checks = row.get("recommended_checks")
    key_telemetry = row.get("key_telemetry")

    return StoredFaultRow(
        fault_type=str(row.get("fault_type") or ""),
        parent_id=0 if row.get("parent_id") is None else int(str(row["parent_id"])),
        category=str(row["category"]) if row.get("category") is not None else None,
        severity=str(row["severity"]) if row.get("severity") is not None else None,
        confidence=str(row["confidence"]) if row.get("confidence") is not None else None,
        symptom=str(row["symptom"]) if row.get("symptom") is not None else None,
        possible_causes=tuple(str(c) for c in possible_causes) if isinstance(possible_causes, list) else None,
        recommended_checks=tuple(str(c) for c in recommended_checks) if isinstance(recommended_checks, list) else None,
        technical_explanation=str(row.get("technical_explanation") or ""),
        key_telemetry=key_telemetry if isinstance(key_telemetry, dict) else None,
        created_at=created_at,
        feedback=str(row["feedback"]) if row.get("feedback") is not None else None,
    )


def get_latest_fault_by_device_id(device_id: str) -> LatestFaultSummary | None:
    """Return the most recent ai_fdd.faults row for device_id (highest id), or None."""
    if not device_id or not str(device_id).strip():
        return None
    query = """
        SELECT id, telemetry_id, device_id, created_at,
               COALESCE(last_seen_at, created_at) AS last_seen_at,
               fault_type, is_resolved
        FROM ai_fdd.faults
        WHERE device_id = %s
        ORDER BY id DESC
        LIMIT 1
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute(query, (device_id.strip(),))
        row = cursor.fetchone()
        if not row:
            return None
        created_at = row["created_at"]
        if not isinstance(created_at, datetime):
            created_at = datetime.fromisoformat(str(created_at))
        last_seen_at = row["last_seen_at"]
        if not isinstance(last_seen_at, datetime):
            last_seen_at = datetime.fromisoformat(str(last_seen_at))
        return LatestFaultSummary(
            id=int(row["id"]),
            telemetry_id=int(row["telemetry_id"]),
            device_id=str(row["device_id"]),
            created_at=created_at,
            last_seen_at=last_seen_at,
            fault_type=str(row["fault_type"] or ""),
            is_resolved=bool(row.get("is_resolved") or False),
        )
    finally:
        conn.close()


def get_latest_sensor_fault_by_device_id(device_id: str):
    """Return the most recent ai_fdd.faults row for device_id (highest id), or None."""
    if not device_id or not str(device_id).strip():
        return None
    query = """
        SELECT id, telemetry_id, device_id, created_at, fault_type, is_resolved
        FROM ai_fdd.faults
        WHERE device_id = %s AND fault_type = %s AND is_resolved = false AND parent_id = 0
        ORDER BY id DESC
        LIMIT 1
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute(query, (device_id.strip(), SensorFault.FAULT_TYPE.value))
        row = cursor.fetchone()
        if not row:
            return None
        return row
    finally:
        conn.close()


def _fault_insert_params(
    fault: LLMExplanation,
    parent_id: int,
    telemetry_id: int,
    device_id: str,
    source: str,
    matched_rule_ids: Sequence[int] | None,
) -> tuple:
    return (
        fault.fault_type,
        parent_id,
        fault.fault_category,
        fault.severity,
        fault.confidence,
        _derive_display_severity(fault.severity, fault.confidence),
        fault.symptom_summary,
        list(fault.possible_causes) if fault.possible_causes else None,
        list(fault.recommended_checks) if fault.recommended_checks else None,
        fault.technical_explanation,
        json.dumps(fault.key_telemetry) if fault.key_telemetry else None,
        telemetry_id,
        device_id,
        source,
        list(matched_rule_ids) if matched_rule_ids else None,
    )


def insert_fault(
    faults: Sequence[LLMExplanation],
    telemetry_id: int,
    device_id: str,
    source: str,
    matched_rule_ids: Sequence[int] | None = None,
) -> None:

    query = """
        INSERT INTO ai_fdd.faults (fault_type, parent_id, category, severity, confidence, display_severity, symptom, possible_causes, recommended_checks, technical_explanation, key_telemetry, telemetry_id, device_id, source, matched_rule_ids)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING id
    """

    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        if len(faults) == 1:
            cursor.execute(
                query,
                _fault_insert_params(
                    faults[0], faults[0].parent_id, telemetry_id, device_id, source, matched_rule_ids
                ),
            )
        else:
            cursor.execute(
                query,
                _fault_insert_params(faults[0], 0, telemetry_id, device_id, source, matched_rule_ids),
            )
            parent_row = cursor.fetchone()
            if parent_row is None:
                raise RuntimeError("INSERT INTO ai_fdd.faults did not return an id")
            parent_id = int(parent_row[0])
            for fault in faults[1:]:
                cursor.execute(
                    query,
                    _fault_insert_params(fault, parent_id, telemetry_id, device_id, source, matched_rule_ids),
                )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def insert_model_prediction(
    telemetry_id: int,
    predicted_value: float,
    actual_value: float,
    shap_explanation: str,
    model_used: str,
    device_id: str,
    model_id: int,
) -> None:
    query = """
        INSERT INTO logs.model_prediction
            (telemetry_id, predicted_value, actual_value, shap_explaination, model_used, device_id, model_id)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(
            query, (telemetry_id, predicted_value, actual_value, shap_explanation, model_used, device_id, model_id)
        )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def get_most_recent_fault(device_id: str) -> RecentFault | None:
    """Latest confirmed diagnosis for device_id for LLM continuity (prior diagnosis, time, operator feedback)."""
    if not device_id or not str(device_id).strip():
        return None
    query = """ SELECT fault_type, parent_id, category, severity, confidence, symptom, possible_causes, recommended_checks,
            technical_explanation, key_telemetry, created_at, feedback FROM ai_fdd.faults WHERE device_id = %s 
            AND is_resolved = false AND telemetry_id = (
                SELECT telemetry_id FROM ai_fdd.faults WHERE device_id = %s AND is_resolved = false ORDER BY id DESC LIMIT 1
            ) ORDER BY id;
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute(query, (device_id.strip(), device_id.strip()))
        rows = cursor.fetchall()
        if not rows:
            return None

        stored_rows = [_parse_stored_fault_row({k: serialize_value(v) for k, v in row.items()}) for row in rows]
        diagnosis = _stored_rows_to_diagnosis(stored_rows)
        return RecentFault(
            llm_response=json.dumps(diagnosis.to_payload()),
            created_at=stored_rows[0].created_at,
            feedback=stored_rows[0].feedback or "",
        )
    finally:
        conn.close()


def record_repeated_fault_occurrence(device_id: str, telemetry_id: int) -> int:
    """Mark the current open fault group for device_id as still active.

    Bumps last_seen_at, last_seen_telemetry_id, and occurrence_count on every
    row that belongs to the latest unresolved fault group for the device
    (the same group that get_most_recent_fault returns). Returns the number
    of rows updated (0 if there is no open fault to touch).
    """
    if not device_id or not str(device_id).strip():
        return 0
    query = """
        UPDATE ai_fdd.faults SET last_seen_at = NOW(), last_seen_telemetry_id = %s, occurrence_count = COALESCE(occurrence_count, 1) + 1 WHERE device_id = %s
          AND is_resolved = false AND telemetry_id = (
              SELECT telemetry_id FROM ai_fdd.faults WHERE device_id = %s AND is_resolved = false ORDER BY id DESC LIMIT 1
          )
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, (telemetry_id, device_id.strip(), device_id.strip()))
        rows_updated = cursor.rowcount or 0
        conn.commit()
        return rows_updated
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def resolve_fault(fault_id: int) -> None:
    """Mark a fault row as resolved by setting is_resolved = TRUE."""
    query = "UPDATE ai_fdd.faults SET is_resolved = TRUE WHERE id = %s"
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, (fault_id,))
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def insert_llm_response_log(
    telemetry_id: int,
    device_id: str,
    llm_response: str,
    metadata: LLMCallMetadata,
    source: str,
    matched_rule_ids: Sequence[int] | None = None,
) -> None:
    """source is 'model' (RF outlier) or 'rule' (rule engine match).
    matched_rule_ids is the list of rules.rule_definitions.id values that
    matched - only meaningful when source == 'rule'."""
    query = """
        INSERT INTO logs.llm_response_log (
            telemetry_id, device_id, mode,
            system_prompt, user_prompt, raw_response, llm_response,
            input_tokens, output_tokens, cache_read_input_tokens,
            cache_creation_input_tokens, total_tokens, latency_ms,
            source, matched_rule_ids
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(
            query,
            (
                telemetry_id,
                device_id,
                metadata.mode,
                metadata.system_prompt,
                metadata.user_prompt,
                metadata.raw_response,
                llm_response,
                metadata.input_tokens,
                metadata.output_tokens,
                metadata.cache_read_input_tokens,
                metadata.cache_creation_input_tokens,
                metadata.total_tokens,
                metadata.latency_ms,
                source,
                list(matched_rule_ids) if matched_rule_ids else None,
            ),
        )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
