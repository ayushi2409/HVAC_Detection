import pandas as pd
from typing import List, Dict, Any
from datetime import datetime, timezone
from src.utils.db import get_device_coordinates
from src.utils.utils import delta_t_to_fahrenheit, get_timezone, convert_utc_to_timezone, to_fahrenheit, to_float
from src.utils.db import get_equipment_category

COLUMN_MAP = {
    # Metadata & Core IDs
    "_time": "ts_time",
    "deviceId": "device_id",
    "equipmentId": "equipment_id",
    "id": "id",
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
    "delatH": "delta_h",
    "deltaHf": "delta_hf",
    "deltaT": "delta_t",
    "deltaTf": "delta_tf",
    "wrp": "wrp",
    "wrt": "wrt",
    "wsp": "wsp",
    "wst": "wst",
}

# Telemetry sends 0/1 for these; store as bool (0 -> False, else True).
BOOL_ZERO_KEYS = ["to", "tw", "ty", "pc"]

CELSIUS_COLUMNS_TO_CONVERT = {
    "oadb_1",
    "radb_1",
    "sadb_1",
    "madb_1",
    "wrt",
    "wst",
    "lltc_1",
    "lltc_2",
    "lltc_3",
    "lltc_4",
    "sltc_1",
    "sltc_2",
    "sltc_3",
    "sltc_4",
    "llcsat_temp_1",
    "llcsat_temp_2",
    "llcsat_temp_3",
    "llcsat_temp_4",
    "slcsat_temp_1",
    "slcsat_temp_2",
    "slcsat_temp_3",
    "slcsat_temp_4",
}

TEMPERATURE_DIFFERENCE_COLUMNS_TO_CONVERT = {
    "llcsub_cooling_1",
    "llcsub_cooling_2",
    "llcsub_cooling_3",
    "llcsub_cooling_4",
    "slcsuper_heat_1",
    "slcsuper_heat_2",
    "slcsuper_heat_3",
    "slcsuper_heat_4",
    "delta_h",
}


def format_telemetry_rows(df: pd.DataFrame) -> List[Dict[str, Any]]:
    df = df.copy()
    df = df.rename(columns={"ts_time": "timestamp"})

    device_id = df["device_id"].iloc[0]
    device_type = get_equipment_category(device_id)
    latitude_longitude = get_device_coordinates(device_id)
    device_timezone = get_timezone(latitude_longitude[0], latitude_longitude[1])
    records: List[Dict[str, Any]] = []
    for _, row in df.iterrows():
        rec: Dict[str, Any] = {}
        for col in df.columns:
            val = row[col]
            if col == "device_id":
                rec[col] = str(val) if val is not None else ""
            elif col == "timestamp":
                rec[col] = convert_utc_to_timezone(val, device_timezone)
            elif val and col in CELSIUS_COLUMNS_TO_CONVERT:
                rec[col] = to_fahrenheit(val)
            elif val and col in TEMPERATURE_DIFFERENCE_COLUMNS_TO_CONVERT:
                rec[col] = delta_t_to_fahrenheit(val)
            else:
                rec[col] = to_float(val)
        if device_type and device_type.lower() == "chiller":
            rec["delta_t"] = rec["wst"] - rec["wrt"]
        else:
            if rec.get("call_for_heat"):
                rec["delta_t"] = rec["sadb_1"] - rec["radb_1"]
            else:
                rec["delta_t"] = rec["radb_1"] - rec["sadb_1"]
            rec["delta_h"] = rec["rarh_1"] - rec["sarh_1"]
        rec["llcsub_cooling_1"] = rec["llcsat_temp_1"] - rec["lltc_1"]
        rec["slcsuper_heat_1"] = rec["sltc_1"] - rec["slcsat_temp_1"]
        if rec["llcsat_temp_1"] is None:
            continue
        records.append(rec)

    return records


def convert_telemetry_to_db_record(api_data: dict) -> dict:
    transformed = {}

    # 1. Core IDs and Timestamp
    transformed[COLUMN_MAP["deviceId"]] = api_data.get("deviceId")
    raw_ts = api_data.get("timestamp") or api_data.get("telemetry", {}).get("ts")
    if raw_ts:
        dt = datetime.fromtimestamp(raw_ts / 1000.0, tz=timezone.utc)
        transformed["ts_time"] = dt.strftime("%Y-%m-%d %H:%M:%S")

    # 2. Extract the three main data blocks
    telemetry = api_data.get("telemetry", {})
    powerbi = telemetry.get("powerbiMeasures", {})
    calc_vals = telemetry.get("calculatedValues", {})

    # 3. Merge everything into one flat dictionary to search against the map
    all_raw_data = {**telemetry, **powerbi, **calc_vals}

    # 4. Apply the mapping
    for key, value in all_raw_data.items():
        if key in COLUMN_MAP:
            # Skip 'ts' here because we already handled it as 'ts_time'
            if key == "ts":
                continue
            out_key = COLUMN_MAP[key]
            if out_key in BOOL_ZERO_KEYS:
                value = bool(value)
            transformed[out_key] = value

    # 5. Handle the special 'targetCalculatedValues' sub-dictionary
    targets = calc_vals.get("targetCalculatedValues", {})
    target_map = {
        "targetSuperheat": ("target_superheat_low", "target_superheat_high"),
        "targetSubcool": ("target_subcool_low", "target_subcool_high"),
        "targetAmperage": ("target_amperage_low", "target_amperage_high"),
        "targetTemperatureSplit": ("target_temperature_split_deg", "target_temperature_split_deg_f"),
    }

    for api_key, (low_col, high_col) in target_map.items():
        if api_key in targets:
            transformed[low_col] = targets[api_key].get("low")
            transformed[high_col] = targets[api_key].get("high")

    return transformed
