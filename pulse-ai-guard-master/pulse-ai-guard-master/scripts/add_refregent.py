import mysql.connector
import psycopg2

# --- CONFIGURATION ---
MYSQL_CONFIG = {"host": "mysql-staging-02.mysql.database.azure.com", "user": "aifdd-staging-app", "password": "password", "database": "nclarity-db-staging-02", "ssl_ca": None, "ssl_disabled": False, "ssl_verify_cert": False}


POSTGRES_URI = "postgresql://mradul:mradul@localhost:7060/staging_nclarity"

# Query to fetch ONLY the Refrigerant "DNA"
SELECT_REFRIGERANT_QUERY = """
SELECT 
    e.pulseId AS device_id,
    r.name AS refrigerant_name,
    r.pressureInfo->>"$.ah" AS p_coeff_h_a,
    r.pressureInfo->>"$.bh" AS p_coeff_h_b,
    r.pressureInfo->>"$.ch" AS p_coeff_h_c,
    r.pressureInfo->>"$.dh" AS p_coeff_h_d,
    r.pressureInfo->>"$.eh" AS p_coeff_h_e,
    r.pressureInfo->>"$.fh" AS p_coeff_h_f,
    r.pressureInfo->>"$.gh" AS p_coeff_h_g,
    r.pressureInfo->>"$.hh" AS p_coeff_h_h,
    r.pressureInfo->>"$.ih" AS p_coeff_h_i
FROM equipment e
JOIN equipmentprofile ep ON ep.equipmentId = e.id
JOIN SystemProfile sp ON ep.systemProfileId = sp.id
JOIN Refrigerant r ON sp.refrigerantId = r.refrigerantId;
"""

# Query to UPDATE existing rows in Postgres
UPDATE_REFRIGERANT_QUERY = """
UPDATE ai_fdd.devices 
SET 
    refrigerant_name = %s,
    p_coeff_h_a = %s,
    p_coeff_h_b = %s,
    p_coeff_h_c = %s,
    p_coeff_h_d = %s,
    p_coeff_h_e = %s,
    p_coeff_h_f = %s,
    p_coeff_h_g = %s,
    p_coeff_h_h = %s,
    p_coeff_h_i = %s,
    synced_at = CURRENT_TIMESTAMP
WHERE device_id = %s;
"""


def sync_refrigerant():
    try:
        # 1. Fetch from MySQL
        print("Connecting to Azure MySQL to fetch refrigerant data...")
        mysql_conn = mysql.connector.connect(**MYSQL_CONFIG)
        mysql_cursor = mysql_conn.cursor(dictionary=True)
        mysql_cursor.execute(SELECT_REFRIGERANT_QUERY)
        rows = mysql_cursor.fetchall()
        print(f"Found refrigerant details for {len(rows)} devices.")

        # 2. Connect to Postgres
        print("Connecting to local Postgres...")
        pg_conn = psycopg2.connect(POSTGRES_URI)
        pg_cursor = pg_conn.cursor()

        # 3. Update Loop
        updated_count = 0
        for r in rows:
            # Clean scientific notation/strings into floats
            def to_float(val):
                try:
                    return float(val) if val is not None else None
                except (ValueError, TypeError):
                    return None

            params = (
                r["refrigerant_name"],
                to_float(r["p_coeff_h_a"]),
                to_float(r["p_coeff_h_b"]),
                to_float(r["p_coeff_h_c"]),
                to_float(r["p_coeff_h_d"]),
                to_float(r["p_coeff_h_e"]),
                to_float(r["p_coeff_h_f"]),
                to_float(r["p_coeff_h_g"]),
                to_float(r["p_coeff_h_h"]),
                to_float(r["p_coeff_h_i"]),
                r["device_id"],  # Used for the WHERE clause
            )

            pg_cursor.execute(UPDATE_REFRIGERANT_QUERY, params)
            if pg_cursor.rowcount > 0:
                updated_count += 1

        pg_conn.commit()
        print(f"✅ Successfully enriched {updated_count} devices with refrigerant data.")

    except Exception as e:
        print(f"❌ Error during sync: {e}")
    finally:
        if "mysql_conn" in locals():
            mysql_conn.close()
        if "pg_conn" in locals():
            pg_conn.close()


if __name__ == "__main__":
    sync_refrigerant()
