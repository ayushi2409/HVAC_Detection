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
}
INFLUX_URL = "https://eastus-1.azure.cloud2.influxdata.com"
INFLUX_TOKEN = "wDpFUSkrs89qAMoXnst9cpPPXfdYt67sCEFc9u3L8koIcsxIXyySVWrxAZ96AqBuHF2rleKzdf1c8-1dpyWiDQ=="
INFLUX_ORG = "14f800f223c22fdf"
INFLUX_BUCKET = "devices_telemetry"

POSTGRES_CONN = "postgresql://mradul:mradul@localhost:7060/nclarity"
TARGET_SCHEMA = "influx_raw"
TARGET_TABLE = "devices_telemetry"
START_TIME = "2026-03-20T00:00:00Z"
STOP_TIME = "now()"  # Or "2026-03-20T00:00:00Z"

# Devices already synced elsewhere; Flux returns telemetry for all other deviceId values.
EXCLUDED_DEVICE_IDS = ["P52195"]


def _parse_config_datetime(value):
    """Turn START_TIME/STOP_TIME config into a timezone-aware UTC datetime."""
    if isinstance(value, datetime):
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)
    if isinstance(value, str) and value.strip().lower() == "now()":
        return datetime.now(timezone.utc)
    if isinstance(value, str):
        s = value.strip()
        if s.endswith("Z"):
            s = s[:-1] + "+00:00"
        return datetime.fromisoformat(s).astimezone(timezone.utc)
    raise TypeError(f"Unsupported time config type: {type(value)!r}")


def fetch_influx_window(query_api, start_iso, stop_iso):
    """Function 1: Handles all InfluxDB querying and initial pivoting."""
    filter_parts = ['r._measurement == "telemetry"']
    for device_id in EXCLUDED_DEVICE_IDS:
        filter_parts.append(f'r.deviceId != "{device_id}"')
    filter_expr = " and ".join(filter_parts)

    flux_query = f"""
    from(bucket: "{INFLUX_BUCKET}")
      |> range(start: {start_iso}, stop: {stop_iso})
      |> filter(fn: (r) => {filter_expr})
      |> pivot(rowKey:["_time", "deviceId"], columnKey: ["_field"], valueColumn: "_value")
      |> drop(columns: ["_start", "_stop", "_measurement", "result", "table"])
    """
    df_raw = query_api.query_data_frame(flux_query)
    
    if df_raw is None or (isinstance(df_raw, list) and len(df_raw) == 0):
        return pd.DataFrame()
        
    return pd.concat(df_raw, ignore_index=True) if isinstance(df_raw, list) else df_raw


def remove_duplicates(df, engine, start_dt, stop_dt):
    """Function 2: Processes types and removes records already present in Postgres."""
    if df.empty:
        return df

    # 1. Rename
    df = df.rename(columns=COLUMN_MAP)
    column_order = list(df.columns)

    # 2. Type handling — build columns once to avoid DataFrame fragmentation (many df[col] = ...)
    bool_set = frozenset(
        [
            "is_occupied",
            "is_unoccupied",
            "call_for_cool",
            "call_for_heat",
            "to",
            "occ_unocc",
            "pc",
            "tw",
            "ty",
        ]
    )
    meta_set = frozenset(
        ["ts_time", "device_id", "equipment_id", "telemetry_id", "mode", "netdog", "rreason"]
    )

    def _transform_column(series, name):
        if name == "ts_time":
            return pd.to_datetime(series)
        if name in bool_set:
            return series.replace({1.0: True, 0.0: False, 1: True, 0: False})
        if name not in meta_set:
            return pd.to_numeric(series, errors="coerce")
        return series

    df = pd.DataFrame(
        {c: _transform_column(df[c], c) for c in column_order},
        columns=column_order,
    )

    # 3. Duplicate Check
    with engine.connect() as conn:
        existing_df = pd.read_sql(text(f"""
            SELECT device_id, telemetry_id 
            FROM {TARGET_SCHEMA}.{TARGET_TABLE} 
            WHERE ts_time >= :start AND ts_time < :stop
        """), conn, params={"start": start_dt, "stop": stop_dt})

    if not existing_df.empty:
        df = df.merge(
            existing_df[['device_id', 'telemetry_id']], 
            on=['device_id', 'telemetry_id'], 
            how='left', 
            indicator=True
        )
        df = df[df['_merge'] == 'left_only'].drop(columns=['_merge'])

    return df


def sync_data():
    """ 
    The Orchestrator:
    1. Sets up connections.
    2. Fetches the Postgres schema.
    3. Runs the 6-day window loop.
    """
    client = InfluxDBClient(url=INFLUX_URL, token=INFLUX_TOKEN, org=INFLUX_ORG, timeout=900_000)
    query_api = client.query_api()
    engine = create_engine(POSTGRES_CONN)

    # 1. Get Schema (Once at the start)
    with engine.connect() as conn:
        query = text(f"SELECT column_name FROM information_schema.columns WHERE table_name = '{TARGET_TABLE}' AND table_schema = '{TARGET_SCHEMA}'")
        db_columns = [row[0] for row in conn.execute(query)]
    
    # CRITICAL: Remove the auto-increment 'id' from our list of columns to insert
    # This allows Postgres to generate the ID automatically.
    cols_to_insert = [c for c in db_columns if c != 'id']

    # 2. Windowing Logic (START_TIME / STOP_TIME in config are strings — parse for arithmetic)
    window_start = _parse_config_datetime(START_TIME)
    window_end = _parse_config_datetime(STOP_TIME)
    current_start = window_start
    window_delta = timedelta(days=2)

    while current_start < window_end:
        current_stop = min(current_start + window_delta, window_end)
        
        # Convert to strings for Influx Query
        start_iso = current_start.strftime('%Y-%m-%dT%H:%M:%SZ')
        stop_iso = current_stop.strftime('%Y-%m-%dT%H:%M:%SZ')

        print(f"\n--- Processing Window: {start_iso} to {stop_iso} ---")

        try:
            # STEP 1: FETCH
            df = fetch_influx_window(query_api, start_iso, stop_iso)

            # STEP 2: CLEAN & DEDUPLICATE
            # We pass current_start/stop to query Postgres for existing rows in this slice
            df = remove_duplicates(df, engine, current_start, current_stop)

            # STEP 3: INSERT
            if not df.empty:
                # Align with schema (fills missing with NaN, drops extra)
                df = df.reindex(columns=cols_to_insert)
                
                print(f"Ingesting {len(df)} unique rows into {TARGET_TABLE}...")
                df.to_sql(
                    TARGET_TABLE, engine, schema=TARGET_SCHEMA,
                    if_exists="append", index=False, chunksize=100, method="multi"
                )
            else:
                print("No new data found or all data already exists in Postgres.")

        except Exception as e:
            print(f"Error processing window {start_iso}: {e}")

        # Move to next 6-day window
        current_start = current_stop

    client.close()
    print("\nSync Successful.")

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
