import mysql.connector
import psycopg2
from psycopg2.extras import execute_values
import json
from typing import Any, cast

# --- CONFIGURATION ---
MYSQL_CONFIG = {
    "host": "mysql-production-01.mysql.database.azure.com",
    "user": "yash",
    "password": "password",
    "database": "nclarity-db-production-01",
    "ssl_ca": None,
    "ssl_disabled": False,
    "ssl_verify_cert": False,
}

POSTGRES_URI = "postgresql://user:password@localhost:7060/test_nclarity"

# ---------------------------------------------------------------------------
# SELECT QUERY
#
# JOINs:
#   device → equipment → equipmentprofile → systemprofile → refrigerant
#                                        → building → customer
#
#   equipment → equipmentprofile is joined via equipment.documentId = ep.id,
#   the actual FK relation (Equipment.profile in schema.prisma). Do NOT join
#   on ep.equipmentId — that column has no FK constraint back to equipment.id
#   and can silently drop equipment rows whose profile was reassigned/stale.
#
# Column sources:
#   [device / equipment / building / customer]
#       device_id, customer_name, building_name, lat/lng, equip_category
#
#   [equipmentprofile — direct columns]
#       serial_number, in_service_date, oa_sensor_optional,
#       volts_sensor_optional, amp_range
#
#   [equipmentprofile — ep.data JSON]
#       unit_tag, manufacturer, model_no, condenser_voltage, tonnage,
#       btu_h, blower_type, blower_voltage, heating_type, alert_thresholds
#
#   [systemprofile — direct columns]
#       system_type, compressor_type, capacity_control,
#       metering_device_type, number_of_circuit (compressorCount),
#       refrigerant_circuits (numberOfRefrigerantCircuits),
#       target_superheat, target_subcooling, heating_mode,
#       evaporator_count, condenser_count, seer_tier, oil_loop
#
#   [refrigerant — direct columns + pressureInfo JSON]
#       refrigerant_name
#       p_coeff_h_a..i  (high-side polynomial coefficients from pressureInfo)
# ---------------------------------------------------------------------------
SELECT_QUERY = """
SELECT
    d.deviceId                                                            AS device_id,
    c.name                                                                AS customer_name,
    b.name                                                                AS building_name,
    b.latitude,
    b.longitude,
    e.type                                                                AS equip_category,

    ep.serialNumber                                                       AS serial_number,
    ep.inServiceDate                                                      AS in_service_date,
    ep.oaSensorOptional                                                   AS oa_sensor_optional,
    ep.voltsSensorOptional                                                AS volts_sensor_optional,
    ep.ctRange                                                            AS amp_range,

    ep.data->>'$.equipmentInfo.System.Name'                               AS unit_tag,
    ep.data->>'$.equipmentInfo.Condenser.Manufacturer'                    AS manufacturer,
    ep.data->>'$.equipmentInfo.Condenser.ModelNumber'                     AS model_no,
    ep.data->>'$.equipmentInfo.Condenser.NominalVoltage'                  AS condenser_voltage,
    ep.data->>'$.equipmentInfo.System.nominalTonnage'                     AS tonnage,
    ep.data->>'$.equipmentInfo.System.ratedCapacity'                      AS btu_h,
    ep.data->>'$.equipmentInfo.System.blowerType'                         AS blower_type,
    ep.data->>'$.equipmentInfo.System.blowerVoltage'                      AS blower_voltage,
    ep.data->>'$.equipmentInfo.System.furnaceUnitType'                    AS heating_type,
    ep.data->'$.alertConfiguration'                                       AS alert_thresholds,

    sp.systemType                                                         AS system_type,
    sp.compressorType                                                     AS compressor_type,
    sp.capacityControl                                                    AS capacity_control,
    sp.meteringDeviceType                                                 AS metering_device_type,
    sp.compressorCount                                                    AS number_of_circuit,
    sp.numberOfRefrigerantCircuits                                        AS refrigerant_circuits,
    sp.targetSuperheat                                                    AS target_superheat,
    sp.targetSubCooling                                                   AS target_subcooling,
    sp.heatingMode                                                        AS heating_mode,
    sp.evaporatorCount                                                    AS evaporator_count,
    sp.condensorCount                                                     AS condenser_count,
    sp.condenserEfficiencyValue                                           AS seer_tier,
    sp.oilLoop                                                            AS oil_loop,

    r.name                                                                AS refrigerant_name,
    r.pressureInfo->>'$.ah'                                               AS p_coeff_h_a,
    r.pressureInfo->>'$.bh'                                               AS p_coeff_h_b,
    r.pressureInfo->>'$.ch'                                               AS p_coeff_h_c,
    r.pressureInfo->>'$.dh'                                               AS p_coeff_h_d,
    r.pressureInfo->>'$.eh'                                               AS p_coeff_h_e,
    r.pressureInfo->>'$.fh'                                               AS p_coeff_h_f,
    r.pressureInfo->>'$.gh'                                               AS p_coeff_h_g,
    r.pressureInfo->>'$.hh'                                               AS p_coeff_h_h,
    r.pressureInfo->>'$.ih'                                               AS p_coeff_h_i

FROM device d
JOIN equipment e          ON d.id              = e.deviceId
JOIN equipmentprofile ep  ON e.documentId      = ep.id
JOIN systemprofile sp     ON ep.systemProfileId = sp.id
JOIN refrigerant r        ON sp.refrigerantId  = r.refrigerantId
JOIN building b           ON e.buildingId      = b.id
JOIN customer c           ON b.customerId      = c.id;
"""

# ---------------------------------------------------------------------------
# UPSERT — all columns refreshed on conflict (full re-sync every run).
#
# Intentionally excluded:
#   dehumidification_present  — app-managed, never overwritten by this script
#   id, synced_at             — managed by Postgres
# ---------------------------------------------------------------------------
INSERT_QUERY = """
INSERT INTO ai_fdd.devices (
    device_id,
    customer_name,
    building_name,
    latitude,
    longitude,
    equip_category,
    serial_number,
    in_service_date,
    oa_sensor_optional,
    volts_sensor_optional,
    amp_range,
    unit_tag,
    manufacturer,
    model_no,
    condenser_voltage,
    tonnage,
    btu_h,
    blower_type,
    blower_voltage,
    heating_type,
    alert_thresholds,
    system_type,
    compressor_type,
    capacity_control,
    metering_device_type,
    number_of_circuit,
    refrigerant_circuits,
    target_superheat,
    target_subcooling,
    heating_mode,
    evaporator_count,
    condenser_count,
    seer_tier,
    oil_loop,
    refrigerant_name,
    p_coeff_h_a,
    p_coeff_h_b,
    p_coeff_h_c,
    p_coeff_h_d,
    p_coeff_h_e,
    p_coeff_h_f,
    p_coeff_h_g,
    p_coeff_h_h,
    p_coeff_h_i
) VALUES %s
ON CONFLICT (device_id) DO UPDATE SET
    customer_name         = EXCLUDED.customer_name,
    building_name         = EXCLUDED.building_name,
    latitude              = EXCLUDED.latitude,
    longitude             = EXCLUDED.longitude,
    equip_category        = EXCLUDED.equip_category,
    serial_number         = EXCLUDED.serial_number,
    in_service_date       = EXCLUDED.in_service_date,
    oa_sensor_optional    = EXCLUDED.oa_sensor_optional,
    volts_sensor_optional = EXCLUDED.volts_sensor_optional,
    amp_range             = EXCLUDED.amp_range,
    unit_tag              = EXCLUDED.unit_tag,
    manufacturer          = EXCLUDED.manufacturer,
    model_no              = EXCLUDED.model_no,
    condenser_voltage     = EXCLUDED.condenser_voltage,
    tonnage               = EXCLUDED.tonnage,
    btu_h                 = EXCLUDED.btu_h,
    blower_type           = EXCLUDED.blower_type,
    blower_voltage        = EXCLUDED.blower_voltage,
    heating_type          = EXCLUDED.heating_type,
    alert_thresholds      = EXCLUDED.alert_thresholds,
    system_type           = EXCLUDED.system_type,
    compressor_type       = EXCLUDED.compressor_type,
    capacity_control      = EXCLUDED.capacity_control,
    metering_device_type  = EXCLUDED.metering_device_type,
    number_of_circuit     = EXCLUDED.number_of_circuit,
    refrigerant_circuits  = EXCLUDED.refrigerant_circuits,
    target_superheat      = EXCLUDED.target_superheat,
    target_subcooling     = EXCLUDED.target_subcooling,
    heating_mode          = EXCLUDED.heating_mode,
    evaporator_count      = EXCLUDED.evaporator_count,
    condenser_count       = EXCLUDED.condenser_count,
    seer_tier             = EXCLUDED.seer_tier,
    oil_loop              = EXCLUDED.oil_loop,
    refrigerant_name      = EXCLUDED.refrigerant_name,
    p_coeff_h_a           = EXCLUDED.p_coeff_h_a,
    p_coeff_h_b           = EXCLUDED.p_coeff_h_b,
    p_coeff_h_c           = EXCLUDED.p_coeff_h_c,
    p_coeff_h_d           = EXCLUDED.p_coeff_h_d,
    p_coeff_h_e           = EXCLUDED.p_coeff_h_e,
    p_coeff_h_f           = EXCLUDED.p_coeff_h_f,
    p_coeff_h_g           = EXCLUDED.p_coeff_h_g,
    p_coeff_h_h           = EXCLUDED.p_coeff_h_h,
    p_coeff_h_i           = EXCLUDED.p_coeff_h_i,
    synced_at             = CURRENT_TIMESTAMP;
"""

# ---------------------------------------------------------------------------
# DELETE — removes devices from Postgres that no longer exist in MySQL.
# Run in the same transaction as the upsert so a failure on either side
# rolls back both.
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def safe_int(val):
    if val is None:
        return None
    try:
        return int(float(str(val).strip()))
    except (ValueError, TypeError):
        return None


def safe_float(val, default=None):
    try:
        return float(val) if val is not None else default
    except (ValueError, TypeError):
        return default


def safe_bool(val):
    if val is None:
        return None
    return bool(int(val))


def safe_tonnage(val):
    """
    Trusted as-is from MySQL — only exception is -1 which is a sentinel
    for 'unknown' and should be stored as NULL rather than a real value.
    """
    f = safe_float(val)
    if f is None or f < 0:
        return None
    return f


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def migrate():
    mysql_conn = None
    pg_conn = None
    try:
        # 1. Fetch from Azure MySQL
        print("Connecting to Azure MySQL...")
        mysql_conn = mysql.connector.connect(**MYSQL_CONFIG)
        mysql_cursor = mysql_conn.cursor(dictionary=True)
        mysql_cursor.execute(SELECT_QUERY)
        # mysql-connector's stubs type fetchall() as List[Tuple, ...] regardless of
        # dictionary=True; at runtime a dictionary cursor returns dict rows.
        rows = cast(list[dict[str, Any]], mysql_cursor.fetchall())
        print(f"Fetched {len(rows)} devices from MySQL.")

        # Safety guard: an empty result almost certainly means a bad query/
        # connection rather than a legitimately empty fleet. Trusting it would
        # make step 2 delete every device in Postgres, so bail out instead.
        if not rows:
            raise RuntimeError("MySQL query returned 0 devices — aborting before it wipes Postgres.")

        device_ids = [r["device_id"] for r in rows]

        # 2. Transform
        prepared_data = []
        for r in rows:
            alert = r.get("alert_thresholds")
            prepared_data.append(
                (
                    r["device_id"],
                    r.get("customer_name"),
                    r.get("building_name"),
                    safe_float(r.get("latitude"), default=0.0),
                    safe_float(r.get("longitude"), default=0.0),
                    r.get("equip_category"),
                    # equipmentprofile: direct
                    r.get("serial_number"),
                    r.get("in_service_date"),
                    safe_bool(r.get("oa_sensor_optional")),
                    safe_bool(r.get("volts_sensor_optional")),
                    r.get("amp_range"),
                    # equipmentprofile: JSON
                    r.get("unit_tag"),
                    r.get("manufacturer"),
                    r.get("model_no"),
                    r.get("condenser_voltage"),
                    safe_tonnage(r.get("tonnage")),  # -1 → NULL, all else trusted as-is
                    safe_int(r.get("btu_h")),
                    r.get("blower_type"),
                    r.get("blower_voltage"),
                    r.get("heating_type"),
                    json.dumps(alert) if alert is not None else None,
                    # systemprofile
                    r.get("system_type"),
                    r.get("compressor_type"),
                    r.get("capacity_control"),
                    r.get("metering_device_type"),
                    safe_int(r.get("number_of_circuit")),
                    safe_int(r.get("refrigerant_circuits")),
                    safe_int(r.get("target_superheat")),
                    safe_int(r.get("target_subcooling")),
                    safe_bool(r.get("heating_mode")),
                    safe_int(r.get("evaporator_count")),
                    safe_int(r.get("condenser_count")),
                    r.get("seer_tier"),
                    safe_bool(r.get("oil_loop")),
                    # refrigerant
                    r.get("refrigerant_name"),
                    safe_float(r.get("p_coeff_h_a")),
                    safe_float(r.get("p_coeff_h_b")),
                    safe_float(r.get("p_coeff_h_c")),
                    safe_float(r.get("p_coeff_h_d")),
                    safe_float(r.get("p_coeff_h_e")),
                    safe_float(r.get("p_coeff_h_f")),
                    safe_float(r.get("p_coeff_h_g")),
                    safe_float(r.get("p_coeff_h_h")),
                    safe_float(r.get("p_coeff_h_i")),
                )
            )

        # 3. Connect to Postgres and upsert
        print("Connecting to local Postgres via URI...")
        pg_conn = psycopg2.connect(POSTGRES_URI)
        pg_cursor = pg_conn.cursor()

        print(f"Upserting {len(prepared_data)} rows into ai_fdd.devices...")
        execute_values(pg_cursor, INSERT_QUERY, prepared_data)

        # 4. Delete devices from Postgres that are no longer present in MySQL.
        print("Checking for devices in Postgres that no longer exist in MySQL...")
        DELETE_QUERY = """DELETE FROM ai_fdd.devices WHERE device_id <> ALL(%s) RETURNING device_id; """
        pg_cursor.execute(DELETE_QUERY, (device_ids,))
        deleted = pg_cursor.fetchall()
        if deleted:
            deleted_ids = [row[0] for row in deleted]
            print(f"Deleting {len(deleted_ids)} stale device(s) from Postgres: {deleted_ids}")
        else:
            print("No stale devices found in Postgres.")

        pg_conn.commit()
        print("✅ Sync complete!")

    except Exception as e:
        print(f"❌ Error: {e}")
        if pg_conn:
            pg_conn.rollback()
    finally:
        if mysql_conn:
            mysql_conn.close()
        if pg_conn:
            pg_conn.close()


if __name__ == "__main__":
    migrate()
