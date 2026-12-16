import pandas as pd
from influxdb_client import InfluxDBClient
from sqlalchemy import create_engine, text
from datetime import datetime, timedelta, timezone

# --- CONFIGURATION ---
COLUMN_MAP = {
    # Metadata & Core IDs
    "_time": "ts_time",
    "deviceId": "device_id",
    "equipmentId": "equipment_id",
    "id": "telemetry_id",
    "ts": "ts",
    "seq": "seq",
    # Status & Booleans
    "isOccupied": "is_occupied",
    "isUnoccupied": "is_unoccupied",
    "callForCool": "call_for_cool",
    "callForHeat": "call_for_heat",
    "to": "to",
    "occUnocc": "occ_unocc",
    "pc": "pc",
    "tw": "tw",
    "ty": "ty",
    # Calculated Performance
    "actualEer": "actual_eer",
    "adjustedBTUPercent": "adjusted_btupercent",
    "ampsTon": "amps_ton",
    "btuhDerated": "btuh_derated",
    "btuhLatent": "btuh_latent",
    "btuhNominal": "btuh_nominal",
    "btuhSensible": "btuh_sensible",
    "btuhTotal": "btuh_total",
    "cop": "cop",
    "cost": "cost",
    "eer": "eer",
    "estAirflow": "est_airflow",
    "kwatts": "kwatts",
    "kwattsHour": "kwatts_hour",
    "pf": "pf",
    "pulse_temp": "pulse_temp",
    "rssi_dBm": "rssi_d_bm",
    "totalAmps": "total_amps",
    "totalEstAirflow": "total_est_airflow",
    "watts": "watts",
    # Refrigeration Circuit 1-4 (Hyphen to Underscore)
    "LLCApproach-1": "llcapproach_1",
    "LLCApproach-2": "llcapproach_2",
    "LLCApproach-3": "llcapproach_3",
    "LLCApproach-4": "llcapproach_4",
    "LLCSatTemp-1": "llcsat_temp_1",
    "LLCSatTemp-2": "llcsat_temp_2",
    "LLCSatTemp-3": "llcsat_temp_3",
    "LLCSatTemp-4": "llcsat_temp_4",
    "LLCSubCooling-1": "llcsub_cooling_1",
    "LLCSubCooling-2": "llcsub_cooling_2",
    "LLCSubCooling-3": "llcsub_cooling_3",
    "LLCSubCooling-4": "llcsub_cooling_4",
    "SLCSatTemp-1": "slcsat_temp_1",
    "SLCSatTemp-2": "slcsat_temp_2",
    "SLCSatTemp-3": "slcsat_temp_3",
    "SLCSatTemp-4": "slcsat_temp_4",
    "SLCSuperHeat-1": "slcsuper_heat_1",
    "SLCSuperHeat-2": "slcsuper_heat_2",
    "SLCSuperHeat-3": "slcsuper_heat_3",
    "SLCSuperHeat-4": "slcsuper_heat_4",
    # Sensors (Hyphen to Underscore)
    "sltc-1": "sltc_1",
    "sltc-2": "sltc_2",
    "sltc-3": "sltc_3",
    "sltc-4": "sltc_4",
    "llpc-1": "llpc_1",
    "llpc-2": "llpc_2",
    "llpc-3": "llpc_3",
    "llpc-4": "llpc_4",
    "lltc-1": "lltc_1",
    "lltc-2": "lltc_2",
    "lltc-3": "lltc_3",
    "lltc-4": "lltc_4",
    "volts-1": "volts_1",
    "volts-2": "volts_2",
    "volts-3": "volts_3",
    "amps-1": "amps_1",
    "amps-2": "amps_2",
    "amps-3": "amps_3",
    "spc-1": "spc_1",
    "spc-2": "spc_2",
    "spc-3": "spc_3",
    "spc-4": "spc_4",
    # Air Side (Outdoor, Return, Supply, Mixed)
    "oaDewPnt": "oa_dew_pnt",
    "oaDty": "oa_dty",
    "oaEnt": "oa_ent",
    "oaVlm": "oa_vlm",
    "oadb-1": "oadb_1",
    "oadbF": "oadb_f",
    "oapercent": "oapercent",
    "oarh-1": "oarh_1",
    "oawb": "oawb",
    "raDewPnt": "ra_dew_pnt",
    "raDty": "ra_dty",
    "raEnt": "ra_ent",
    "raVlm": "ra_vlm",
    "radb-1": "radb_1",
    "radbF": "radb_f",
    "rapercent": "rapercent",
    "rarh-1": "rarh_1",
    "rawb": "rawb",
    "saDewPnt": "sa_dew_pnt",
    "saDty": "sa_dty",
    "saEnt": "sa_ent",
    "saVlm": "sa_vlm",
    "sadb-1": "sadb_1",
    "sadbF": "sadb_f",
    "sarh-1": "sarh_1",
    "sawb": "sawb",
    "madb-1": "madb_1",
    "madb1F": "madb1f",
    "marh-1": "marh_1",
    # Targets & Thresholds
    "targetAmperageHigh": "target_amperage_high",
    "targetAmperageLow": "target_amperage_low",
    "targetSubcoolHigh": "target_subcool_high",
    "targetSubcoolLow": "target_subcool_low",
    "targetSuperheatHigh": "target_superheat_high",
    "targetSuperheatLow": "target_superheat_low",
    "temperatureSplitDeg": "temperature_split_deg",
    "temperatureSplitDegF": "temperature_split_deg_f",
    "targetTemperatureSplitDeg": "target_temperature_split_deg",
    "targetTemperatureSplitDegF": "target_temperature_split_deg_f",
    # Cycles & Runtimes
    "coolCycle": "cool_cycle",
    "coolMin": "cool_min",
    "heatCycle": "heat_cycle",
    "heatMin": "heat_min",
    "cycle": "cycle",
    "runtimeOne": "runtime_one",
    "timeInCooling": "time_in_cooling",
    "timeInHeating": "time_in_heating",
    # Deltas & Misc
    "ctoaF": "ctoa_f",
    "deltaH": "delta_h",
    "deltaHf": "delta_hf",
    "deltaT": "delta_t",
    "deltaTf": "delta_tf",
    "wrp": "wrp",
    "wrt": "wrt",
    "wsp": "wsp",
    "wst": "wst",
    "mode": "mode",
    "netdog": "netdog",
    "rreason": "rreason",
    "sltc1f": "sltc1f",
    "sltc2f": "sltc2f",
    "sltc3f": "sltc3f",
    "sltc4f": "sltc4f",
    "lltc1f": "lltc1f",
    "lltc2f": "lltc2f",
    "lltc3f": "lltc3f",
    "lltc4f": "lltc4f",
}
INFLUX_URL = "https://eastus-1.azure.cloud2.influxdata.com"
# INFLUX_TOKEN = "wDpFUSkrs89qAMoXnst9cpPPXfdYt67sCEFc9u3L8koIcsxIXyySVWrxAZ96AqBuHF2rleKzdf1c8-1dpyWiDQ==" # production
INFLUX_TOKEN = "8hRp4t2adVoQVQcG9-QA3i-L69GrcsivG2l6CEAGWHMPmTLwTDKRem8oafYMKfOPJJ58DM8QH5gqSwMljOhy8A==" # staging
# INFLUX_ORG = "14f800f223c22fdf" # production
INFLUX_ORG = "1568a2853e4b345d" # staging
INFLUX_BUCKET = "devices_telemetry"

POSTGRES_CONN = "postgresql://mradul:mradul@localhost:7060/staging_nclarity"
TARGET_SCHEMA = "ai_fdd"
TARGET_TABLE = "telemetry_data"
START_TIME = "2026-02-01T00:00:00Z"
STOP_TIME = "now()"  # Or "2026-03-20T00:00:00Z"
WINDOW_DAYS = 6

DEVICE_IDS = ["P52478", "P52425", "P52029", "P52033", "P52031"]

def sync_data():
    client = InfluxDBClient(url=INFLUX_URL, token=INFLUX_TOKEN, org=INFLUX_ORG, timeout=900_000)
    query_api = client.query_api()
    engine = create_engine(POSTGRES_CONN)

    # 1. Parse Start and Stop times
    overall_start = datetime.fromisoformat(START_TIME.replace("Z", ""))
    if STOP_TIME == "now()":
        overall_stop = datetime.utcnow()
    else:
        overall_stop = datetime.fromisoformat(STOP_TIME.replace("Z", ""))

    current_start = overall_start

    # 2. Loop through windows
    while current_start < overall_stop:
        current_stop = min(current_start + timedelta(days=WINDOW_DAYS), overall_stop)
        
        flux_start = current_start.isoformat() + "Z"
        flux_stop = current_stop.isoformat() + "Z"
        
        print(f"\n--- Processing Window: {flux_start} to {flux_stop} ---")

        devices_filter = " or ".join([f'r.deviceId == "{id}"' for id in DEVICE_IDS])
        flux_query = f"""
        from(bucket: "{INFLUX_BUCKET}")
          |> range(start: {flux_start}, stop: {flux_stop})
          |> filter(fn: (r) => r._measurement == "telemetry")
          |> filter(fn: (r) => {devices_filter})
          |> pivot(rowKey:["_time", "deviceId"], columnKey: ["_field"], valueColumn: "_value")
          |> drop(columns: ["_start", "_stop", "_measurement", "result", "table"])
        """

        try:
            df_raw = query_api.query_data_frame(flux_query)

            if df_raw is None or (isinstance(df_raw, list) and len(df_raw) == 0) or (isinstance(df_raw, pd.DataFrame) and df_raw.empty):
                print(f"No data found for window {flux_start}.")
            else:
                df = pd.concat(df_raw, ignore_index=True) if isinstance(df_raw, list) else df_raw
                
                # --- Step A: Rename and Convert Types ---
                df.rename(columns=COLUMN_MAP, inplace=True)
                
                if "ts_time" in df.columns:
                    df["ts_time"] = pd.to_datetime(df["ts_time"])

                bool_cols = ["is_occupied", "is_unoccupied", "call_for_cool", "call_for_heat", "to", "occ_unocc", "pc", "tw", "ty"]
                # Include any string/text columns here to prevent numeric coercion
                meta_cols = ["ts_time", "device_id", "equipment_id", "mode", "netdog", "rreason"]

                for col in df.columns:
                    if col in bool_cols:
                        df[col] = df[col].replace({1.0: True, 0.0: False, 1: True, 0: False})
                    elif col not in meta_cols and col in df.columns:
                        df[col] = pd.to_numeric(df[col], errors="coerce")

                # --- Step B: Align with Postgres Schema ---
                with engine.connect() as conn:
                    db_cols_query = text(f"""
                        SELECT column_name 
                        FROM information_schema.columns 
                        WHERE table_name = '{TARGET_TABLE}' 
                        AND table_schema = '{TARGET_SCHEMA}'
                    """)
                    db_columns = [row[0] for row in conn.execute(db_cols_query)]
                
                # IMPORTANT: Remove 'id' from the list so Postgres generates it automatically
                if 'id' in db_columns:
                    db_columns.remove('id')
                
                # Reindex ensures the DF has exactly the columns the DB expects, in the right order
                # Columns in DB but not in DF will be filled with NaN (NULL)
                df = df.reindex(columns=db_columns)

                # --- Step C: Insert into Postgres ---
                print(f"Ingesting {len(df)} rows into {TARGET_SCHEMA}.{TARGET_TABLE}...")
                df.to_sql(
                    TARGET_TABLE, 
                    engine, 
                    schema=TARGET_SCHEMA, 
                    if_exists="append",
                    index=False, 
                    chunksize=500, # Increased chunksize for better performance
                    method="multi"
                )
                print(f"Window {flux_start} synced successfully.")

        except Exception as e:
            print(f"Failed at window {flux_start}: {e}")
            import traceback
            traceback.print_exc() 
        
        current_start = current_stop

    client.close()
    print("\nFull Sync Completed.")

def get_influx_columns():
    client = InfluxDBClient(url=INFLUX_URL, token=INFLUX_TOKEN, org=INFLUX_ORG, timeout=900_000)
    query_api = client.query_api()

    # Query a small sample to get headers
    flux_query = f"""
    from(bucket: "{INFLUX_BUCKET}")
      |> range(start: -1d)
      |> filter(fn: (r) => r._measurement == "telemetry")
      |> limit(n:1)
      |> pivot(rowKey:["_time", "deviceId"], columnKey: ["_field"], valueColumn: "_value")
    """

    try:
        df_raw = query_api.query_data_frame(flux_query)
        df = pd.concat(df_raw, ignore_index=True) if isinstance(df_raw, list) else df_raw

        print("\n--- COPY THESE INFLUX COLUMNS AND SEND THEM TO ME ---")
        print(df.columns.tolist())
        print("----------------------------------------------------\n")

    except Exception as e:
        print(f"Error fetching columns: {e}")
    finally:
        client.close()


if __name__ == "__main__":
    # get_influx_columns()
    sync_data()
