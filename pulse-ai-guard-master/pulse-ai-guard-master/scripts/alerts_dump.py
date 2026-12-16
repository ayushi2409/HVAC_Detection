import pandas as pd
from influxdb_client import InfluxDBClient
from sqlalchemy import create_engine, text
from datetime import datetime, timedelta, timezone

# --- CONFIGURATION ---
INFLUX_URL = "https://eastus-1.azure.cloud2.influxdata.com"
INFLUX_TOKEN = "wDpFUSkrs89qAMoXnst9cpPPXfdYt67sCEFc9u3L8koIcsxIXyySVWrxAZ96AqBuHF2rleKzdf1c8-1dpyWiDQ=="
INFLUX_ORG = "14f800f223c22fdf"
INFLUX_BUCKET = "alerts"  # Based on your Bash script

POSTGRES_CONN = "postgresql://yash:yash@localhost:5432/nclarity"
TARGET_SCHEMA = "influx_raw"
TARGET_TABLE = "alerts"

DEVICE_IDS = ["P53059", "P53074", "P53294", "P53051"]

def backfill_alerts_direct():
    client = InfluxDBClient(url=INFLUX_URL, token=INFLUX_TOKEN, org=INFLUX_ORG, timeout=900_000)
    query_api = client.query_api()
    engine = create_engine(POSTGRES_CONN)
    
    # 15 Months range
    end_date = datetime.now(timezone.utc)
    start_date = end_date - timedelta(days=455) 
    
    # Process in 30-day chunks (Alerts are usually less dense than telemetry)
    chunk_delta = timedelta(days=30)
    current_start = start_date

    # Get DB columns for alignment
    with engine.connect() as conn:
        db_cols_query = text(f"SELECT column_name FROM information_schema.columns WHERE table_name = '{TARGET_TABLE}' AND table_schema = '{TARGET_SCHEMA}'")
        db_columns = [str(row[0]) for row in conn.execute(db_cols_query)]

    print(f"Starting direct backfill from {start_date.date()} to {end_date.date()}...")

    while current_start < end_date:
        current_end = current_start + chunk_delta
        if current_end > end_date:
            current_end = end_date

        print(f"--- Processing: {current_start.strftime('%Y-%m-%d')} to {current_end.strftime('%Y-%m-%d')} ---")
        
        # Build device filter
        devices_filter = ' or '.join([f'r.deviceId == "{id}"' for id in DEVICE_IDS])
        
        flux_query = f'''
        from(bucket: "{INFLUX_BUCKET}")
          |> range(start: {current_start.isoformat()}, stop: {current_end.isoformat()})
          |> filter(fn: (r) => r._measurement == "alert")
          |> filter(fn: (r) => {devices_filter})
          |> pivot(rowKey:["_time", "deviceId"], columnKey: ["_field"], valueColumn: "_value")
          |> drop(columns: ["_start", "_stop", "_measurement", "result", "table"])
        '''

        try:
            df_raw = query_api.query_data_frame(flux_query)
            
            if df_raw is not None and not (isinstance(df_raw, list) and len(df_raw) == 0):
                df = pd.concat(df_raw, ignore_index=True) if isinstance(df_raw, list) else df_raw
                
                # Align with Postgres Columns
                df.rename(columns={'_time': '_time'}, inplace=True)
                df = df.reindex(columns=db_columns)
                
                # Type Conversions for Alerts
                bool_cols = ['isRelapse', 'isTrendyInsight']
                time_cols = ['resolvedTimestamp', 'telemetryTimestamp']

                for col in df.columns:
                    if col in bool_cols:
                        df[col] = df[col].replace({1.0: True, 0.0: False, 1: True, 0: False, "true": True, "false": False})
                    elif col in time_cols:
                        df[col] = pd.to_datetime(df[col], errors='coerce')

                # Direct Ingest
                df.to_sql(TARGET_TABLE, engine, schema=TARGET_SCHEMA, if_exists='append', index=False, method='multi', chunksize=500)
                print(f"   Successfully inserted {len(df)} rows.")
            else:
                print("   No alerts found in this period.")

        except Exception as e:
            print(f"   Error in chunk {current_start.date()}: {e}")
        
        current_start = current_end

    print("--- Alerts Backfill Complete ---")
    client.close()

if __name__ == "__main__":
    backfill_alerts_direct()
