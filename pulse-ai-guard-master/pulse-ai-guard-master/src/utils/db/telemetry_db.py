"""DB operations for telemetry data and device details."""

from datetime import datetime
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

from psycopg2.extras import RealDictCursor, execute_values
from config.settings import ENV_DB_CONFIG
from config.config_reader import get_columns_from_config
from src.utils.db.connection import connect_db
from src.utils.types import DeviceProfile
from src.utils.utils import get_location
import logging

logger = logging.getLogger(__name__)


def fetch_telemetry_in_window(
    device_id: str,
    start_ts_utc: datetime,
    end_ts_utc: datetime,
    config_file: str | Path,
) -> List[Dict[str, Any]]:

    if not device_id or not str(device_id).strip():
        return []
    if start_ts_utc >= end_ts_utc:
        return []
    variables = get_columns_from_config(config_file)
    columns = ["device_id"] + [c.strip() for c in variables if c and c.strip() and c.strip() != "device_id"]
    select_clause = ", ".join(f'"{c}"' for c in columns) if columns else "*"
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute(
            f"""
            SELECT {select_clause}
            FROM ai_fdd.telemetry_data
            WHERE device_id = %s
              AND ts_time >= %s
              AND ts_time <  %s
            ORDER BY ts_time ASC
            """,
            (device_id.strip(), start_ts_utc, end_ts_utc),
        )
        return [dict(row) for row in cursor.fetchall()]
    finally:
        conn.close()


def insert_telemetry_record(payload: Dict[str, Any]) -> int:
    """INSERT one row into ai_fdd.telemetry_data. Columns match payload keys in insertion order (use `convert_telemetry_to_db_record` so names match the table)."""
    if not payload:
        raise ValueError("insert_telemetry_record requires a non-empty payload")
    columns = list(payload.keys())
    quoted = ", ".join(f'"{c}"' for c in columns)
    placeholders = ", ".join(["%s"] * len(columns))
    query = f"INSERT INTO ai_fdd.telemetry_data ({quoted}) VALUES ({placeholders}) RETURNING id"
    params = [payload[k] for k in columns]
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, params)
        row = cursor.fetchone()
        if row is None:
            raise RuntimeError("insert_telemetry_record: INSERT returned no id (RETURNING id missing or failed)")
        new_id = int(row[0])
        conn.commit()
        return new_id
    except Exception as e:
        logger.error("Error inserting telemetry record: %s", e)
        conn.rollback()
        raise
    finally:
        conn.close()


def insert_telemetry_records_bulk(payloads: List[Dict[str, Any]]) -> List[int]:
    """Bulk-insert many rows into ai_fdd.telemetry_data in a single round trip.

    Each device's payload may only contain the keys present in its own
    telemetry (see `convert_telemetry_to_db_record`), so rows in the same
    batch can have different key sets - missing keys are inserted as NULL by
    using the union of keys across the batch as the column list. Returns
    inserted ids in the same order as `payloads` (a single multi-row VALUES
    INSERT evaluates and RETURNS rows in input order).
    """
    if not payloads:
        return []
    columns: list[str] = []
    seen: set[str] = set()
    for payload in payloads:
        for col in payload:
            if col not in seen:
                seen.add(col)
                columns.append(col)
    quoted = ", ".join(f'"{c}"' for c in columns)
    query = f"INSERT INTO ai_fdd.telemetry_data ({quoted}) VALUES %s RETURNING id"
    rows = [tuple(payload.get(c) for c in columns) for payload in payloads]
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        result_rows = execute_values(cursor, query, rows, page_size=len(rows), fetch=True)
        conn.commit()
        return [int(row[0]) for row in result_rows]
    except Exception as e:
        logger.error("Error bulk inserting %d telemetry records: %s", len(payloads), e)
        conn.rollback()
        raise
    finally:
        conn.close()


def is_device_allowed(device_id: str) -> bool:
    """Return True if device_id exists in ai_fdd.allowed_devices."""
    if not device_id or not str(device_id).strip():
        return False
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT 1 FROM ai_fdd.allowed_devices WHERE device_id = %s LIMIT 1",
            (device_id.strip(),),
        )
        return cursor.fetchone() is not None
    finally:
        conn.close()


def get_all_device_ids() -> list[str]:
    """Fetch distinct non-empty device_ids from ai_fdd.allowed_devices."""
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT DISTINCT device_id FROM ai_fdd.allowed_devices ORDER BY device_id")
        return [row[0].strip() for row in cursor.fetchall()]
    finally:
        conn.close()


def update_physics_inferred_mode(telemetry_id: int, inferred_mode: str) -> None:
    """Update physics_inferred_mode column for an already-inserted telemetry row."""
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE ai_fdd.telemetry_data SET physics_inferred_mode = %s WHERE id = %s",
            (inferred_mode, telemetry_id),
        )
        conn.commit()
    finally:
        conn.close()


def get_physics_stable_since(device_id: str, inferred_mode: str, threshold_minutes: int) -> float | None:
    """
    Returns elapsed minutes since the earliest telemetry row where both call flags are false
    and physics_inferred_mode matches inferred_mode, within the last threshold_minutes window.
    Returns None if no such rows exist.
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT MIN(ts_time)
            FROM ai_fdd.telemetry_data
            WHERE device_id = %s
              AND call_for_cool = FALSE
              AND call_for_heat = FALSE
              AND physics_inferred_mode = %s
              AND ts_time >= NOW() - INTERVAL '1 minute' * %s
            """,
            (device_id, inferred_mode, threshold_minutes),
        )
        first_seen = cursor.fetchone()[0]
        if first_seen is None:
            return None
        return (datetime.now(timezone.utc) - first_seen).total_seconds() / 60.0
    finally:
        conn.close()


def get_device_coordinates(device_id: str) -> tuple[float, float] | None:
    """Fetch latitude and longitude for a device from ai_fdd.devices."""
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT latitude, longitude FROM ai_fdd.devices WHERE device_id = %s", (device_id,))
        return cursor.fetchone()
    finally:
        conn.close()


def get_equipment_category(device_id: str) -> str | None:
    """Return the equip_category for a device from ai_fdd.devices, or None if not found."""
    if not device_id or not str(device_id).strip():
        return None
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT equip_category FROM ai_fdd.devices WHERE device_id = %s",
            (device_id.strip(),),
        )
        row = cursor.fetchone()
        return row[0] if row else None
    finally:
        conn.close()


def get_equipment_category_by_device_id() -> Dict[str, str | None]:
    """Fetch equip_category for every device in ai_fdd.devices, keyed by device_id.

    Bulk counterpart to `get_equipment_category` - lets a caller cache the
    whole device->category mapping instead of querying per device_id.
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT device_id, equip_category FROM ai_fdd.devices")
        return {row[0].strip(): row[1] for row in cursor.fetchall() if row[0] and row[0].strip()}
    finally:
        conn.close()


def has_active_call_flags(device_id: str) -> bool:
    """Return True if the device has reported a valid call flag in the last 30 days (ai_fdd.devices)."""
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT has_active_call_flags FROM ai_fdd.devices WHERE device_id = %s", (device_id,))
        row = cursor.fetchone()
        return bool(row[0]) if row else False
    finally:
        conn.close()


def get_device_profile(device_id: str) -> DeviceProfile:
    # We select the specific columns needed for the dataclass
    query = """
        SELECT
            latitude, longitude, unit_tag, equip_category, system_type, manufacturer,
            model_no, tonnage, btu_h, blower_type, blower_voltage, condenser_voltage,
            heating_type, amp_range, alert_thresholds, refrigerant_name,
            p_coeff_h_a, p_coeff_h_b, p_coeff_h_c, p_coeff_h_d,
            p_coeff_h_e, p_coeff_h_f, p_coeff_h_g, p_coeff_h_h, p_coeff_h_i, building_name, capacity_control, dehumidification_present, metering_device_type, target_subcooling,
            number_of_circuit, instructions

        FROM ai_fdd.devices
        WHERE device_id = %s
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        # Use RealDictCursor to get results as a dictionary
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute(query, (device_id,))
        row = cursor.fetchone()

        if not row:
            raise ValueError(f"No device profile found for device_id: {device_id}")

        # 1. Extract and format the coefficients into a dictionary
        coeffs = {
            "ah": float(row["p_coeff_h_a"]) if row["p_coeff_h_a"] else 0.0,
            "bh": float(row["p_coeff_h_b"]) if row["p_coeff_h_b"] else 0.0,
            "ch": float(row["p_coeff_h_c"]) if row["p_coeff_h_c"] else 0.0,
            "dh": float(row["p_coeff_h_d"]) if row["p_coeff_h_d"] else 0.0,
            "eh": float(row["p_coeff_h_e"]) if row["p_coeff_h_e"] else 0.0,
            "fh": float(row["p_coeff_h_f"]) if row["p_coeff_h_f"] else 0.0,
            "gh": float(row["p_coeff_h_g"]) if row["p_coeff_h_g"] else 0.0,
            "hh": float(row["p_coeff_h_h"]) if row["p_coeff_h_h"] else 0.0,
            "ih": float(row["p_coeff_h_i"]) if row["p_coeff_h_i"] else 0.0,
        }
        location = get_location(float(row["latitude"]), float(row["longitude"]))

        # 2. Return the populated DeviceProfile dataclass
        return DeviceProfile(
            location=location,
            unit_tag=row["unit_tag"],
            equip_category=row["equip_category"],
            system_type=row["system_type"],
            manufacturer=row["manufacturer"],
            model_no=row["model_no"],
            tonnage=float(row["tonnage"]) if row["tonnage"] else 0.0,
            btu_h=float(row["btu_h"]) if row["btu_h"] else 0.0,
            blower_type=row["blower_type"],
            blower_voltage=row["blower_voltage"],
            condenser_voltage=row["condenser_voltage"],
            heating_type=row["heating_type"],
            amp_range=row["amp_range"],
            building_name=row["building_name"],
            # If alert_thresholds is stored as JSONB, psycopg2 usually auto-converts to dict/list
            alert_thresholds=(row["alert_thresholds"] if isinstance(row["alert_thresholds"], dict) else {}),
            refrigerant_name=row["refrigerant_name"],
            refrigerant_pressure_coefficients=coeffs,
            capacity_control=row["capacity_control"],
            dehumidification_present=row["dehumidification_present"],
            metering_device_type=row["metering_device_type"],
            target_subcooling=row["target_subcooling"],
            number_of_circuits=row["number_of_circuit"],
            instructions=row["instructions"],
        )
    finally:
        conn.close()
