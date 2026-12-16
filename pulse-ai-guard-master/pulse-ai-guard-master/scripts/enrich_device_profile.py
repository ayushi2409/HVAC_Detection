import mysql.connector
import psycopg2

# --- CONFIGURATION ---
MYSQL_CONFIG = {"host": "mysql-staging-02.mysql.database.azure.com", "user": "aifdd-staging-app", "password": "password", "database": "nclarity-db-staging-02", "ssl_ca": None, "ssl_disabled": False, "ssl_verify_cert": False}

POSTGRES_URI = "postgresql://mradul:mradul@localhost:7060/staging_nclarity"

# Query to fetch operational configuration metrics mapped to device IDs
SELECT_CONTEXT_QUERY = """
SELECT 
    d.deviceId AS device_id,
    sp.meteringDeviceType AS metering_device_type,
    sp.targetSubCooling AS target_subcooling,
    sp.capacityControl AS capacity_control,
    sp.evaporatorEfficiencyValue AS evaporator_efficiency
FROM device d
JOIN equipment e ON d.id = e.deviceId
JOIN equipmentprofile ep ON e.id = ep.equipmentId
JOIN SystemProfile sp ON ep.systemProfileId = sp.id;
"""

# Query to selectively update the 4 target machine-context columns inside Postgres
UPDATE_CONTEXT_QUERY = """
UPDATE ai_fdd.devices 
SET 
    metering_device_type = %s,
    target_subcooling = %s,
    capacity_control = %s,
    dehumidification_present = %s,
    synced_at = CURRENT_TIMESTAMP
WHERE device_id = %s;
"""


def enrich_device_profiles():
    try:
        # 1. Fetch data from Azure MySQL
        print("Connecting to Azure MySQL to extract control profile metrics...")
        mysql_conn = mysql.connector.connect(**MYSQL_CONFIG)
        mysql_cursor = mysql_conn.cursor(dictionary=True)
        mysql_cursor.execute(SELECT_CONTEXT_QUERY)
        rows = mysql_cursor.fetchall()
        print(f"Retrieved machine profiles for {len(rows)} devices.")

        # 2. Connect to Local PostgreSQL
        print("Connecting to local PostgreSQL...")
        pg_conn = psycopg2.connect(POSTGRES_URI)
        pg_cursor = pg_conn.cursor()

        # 3. Process records and run safe row updates
        updated_count = 0
        for r in rows:
            # Safely handle potential nulls or unparsed integers
            def clean_int(val):
                try:
                    return int(val) if val is not None else None
                except (ValueError, TypeError):
                    return None

            # Map text Enum directly to Boolean logic on the fly
            # HighLatentCapacity implies a unit optimized for extreme dehumidification tracking
            raw_efficiency = r["evaporator_efficiency"]
            dehumid_present = True if raw_efficiency == "HighLatentCapacity" else False

            params = (r["metering_device_type"], clean_int(r["target_subcooling"]), r["capacity_control"], dehumid_present, r["device_id"])  # Placed directly into the BOOLEAN column  # Used for the WHERE clause restriction

            pg_cursor.execute(UPDATE_CONTEXT_QUERY, params)
            if pg_cursor.rowcount > 0:
                updated_count += 1

        # Commit transaction safely
        pg_conn.commit()
        print(f"✅ Successfully enriched {updated_count} devices with boolean dehumidification profiles and machine context!")

    except Exception as e:
        print(f"❌ Error during update lifecycle: {e}")
    finally:
        if "mysql_conn" in locals():
            mysql_conn.close()
        if "pg_conn" in locals():
            pg_conn.close()


if __name__ == "__main__":
    enrich_device_profiles()
