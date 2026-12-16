"""
Fetch device telemetry from Postgres and write consolidated rows to parquet.
"""

import argparse
import logging
import os
import re
import sys
from pathlib import Path

import pandas as pd
from dotenv import load_dotenv

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from config.paths import Paths
from config.config_reader import ConfigReader, get_columns_from_config
from config.settings import ENV_DB_CONFIG
from src.utils.db.connection import connect_db
from src.utils.file_ops import run_split_or_copy, save_data_configs
from src.utils.circuit_detection import (
    infer_number_of_circuits,
    get_required_not_null_columns,
    build_not_null_conditions,
    classify_empty_result,
    fetch_null_report,
    log_null_report,
)
from src.utils.mode_detector import ModeDetectionSource, ModeDetector
from src.utils.db import get_equipment_category
from src.common_types import DeviceMode

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

logger = logging.getLogger(__name__)

# ==========================================
# CONFIGURATION SECTION
# ==========================================
DATE_FMT = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def _parse_date_arg(value: str) -> str:
    """Validate YYYY-MM-DD and return the string as-is (caller appends time)."""
    if not value or not DATE_FMT.match(value):
        raise ValueError(f"Invalid date format: {value!r}. Use YYYY-MM-DD.")
    return value


def parse_args():
    """Parse CLI: --start, --end (YYYY-MM-DD), optional --devices."""
    parser = argparse.ArgumentParser(
        description="Fetch and consolidate telemetry data from the database.",
    )
    parser.add_argument(
        "--start",
        type=_parse_date_arg,
        default="2025-04-24",
        help="Start date in YYYY-MM-DD (time set to 00:00:00)",
    )
    parser.add_argument(
        "--end",
        type=_parse_date_arg,
        default="2025-06-30",
        help="End date in YYYY-MM-DD (time set to 23:59:59)",
    )
    parser.add_argument(
        "--devices",
        nargs="*",
        default=["P53059", "P53074", "P53070", "P53294", "P53051", "P53075"],
        metavar="DEVICE_ID",
        help="Device ID(s) to fetch (e.g. P53059 P53074). Omit to fetch all devices.",
    )
    parser.add_argument(
        "--column-filter",
        action="store_true",
        help="Filter columns to those derived from config.xml (variables, targets, script extras)",
    )
    parser.add_argument(
        "--split",
        action="store_true",
        default=False,
        help="Run DataSplitter to produce train/validate/test parquet files (default: False)",
    )
    parser.add_argument(
        "--split-ratio",
        nargs=3,
        type=float,
        default=[60, 20, 20],
        metavar=("TRAIN", "VALIDATE", "TEST"),
        help="Train / validate / test split percentages (default: 60 20 20)",
    )
    parser.add_argument(
        "--no-split-copy",
        choices=["train", "validate"],
        default="train",
        help="When not using --split: copy raw_data.parquet to train or validate (default: train)",
    )
    parser.add_argument(
        "--model-label",
        type=str,
        default=None,
        help="Scoped training label such as 15d, 180d, or 365d. When omitted, it is derived from the date range.",
    )
    return parser.parse_args()


def fetch_and_consolidate_data(
    start_time: str,
    end_time: str,
    device_filter: list[str],
    column_filter: bool,
    columns_config: list[str],
    paths: Paths,
    *,
    for_api: bool = False,
) -> tuple[bool, str | None]:
    """
    Query telemetry by date (and optional devices), write rows to parquet.
    When for_api=True: return (False, failure_reason) if no rows, raise on error (no sys.exit).
    When for_api=False: exit process on no rows or error (CLI behaviour).
    """
    conn = None
    try:
        conn = connect_db(ENV_DB_CONFIG)

        conditions: list[str] = []
        params: list = []
        if device_filter:
            conditions.append('t."device_id" IN %s')
            params.append(tuple(device_filter))
        if start_time:
            conditions.append('t."ts_time" >= %s')
            params.append(start_time)
        if end_time:
            conditions.append('t."ts_time" <= %s')
            params.append(end_time)

        base_conditions = list(conditions)
        base_params = list(params)
        number_of_circuit = infer_number_of_circuits(conn, base_conditions, base_params)
        logger.info(
            "Inferred %d circuit(s) for fetch window (devices=%s, %s → %s)",
            number_of_circuit,
            device_filter if device_filter else "ALL",
            start_time,
            end_time,
        )
        device_type = get_equipment_category(device_filter[0])
        required_columns = get_required_not_null_columns(number_of_circuit, device_type)

        if column_filter and columns_config:
            formatted = [f"t.{c.strip()}" for c in columns_config]
            selected_columns = "t.device_id," + ", ".join(formatted)
            query_filter = ConfigReader(paths.CONFIG_FILE).get_query_filter()
            mode_detector = ModeDetector(query_filter, DeviceMode(paths.DEVICE_MODE))
            logger.info(
                "Executing mode-aware query (mode=%s) for %s device(s)...",
                mode_detector.mode,
                len(device_filter) if device_filter else "ALL",
            )
            # Layers 1-3: mode detection + NOT NULL (SQL) → flatten spiky rows → record-count gate.
            result = mode_detector.build_training_dataset(
                conn,
                base_conditions,
                base_params,
                selected_columns,
                required_columns,
                number_of_circuit,
            )
            df = result.data
            fetch_failure_reason = classify_empty_result(result.total_mode_matched, result.null_stats) if df.empty else None
            if result.source == ModeDetectionSource.PHYSICS:
                logger.info("Mode detection source: physics (call flag unavailable)")
            elif result.source == ModeDetectionSource.CALL:
                logger.info("Mode detection source: call flag")
        else:
            selected_columns = "t.*"
            not_null_conditions = build_not_null_conditions(required_columns)
            conditions = base_conditions + not_null_conditions
            where_clause = "WHERE " + " AND ".join(conditions) if conditions else ""
            query = (f"SELECT {selected_columns} FROM ai_fdd.telemetry_data t " f'{where_clause} ORDER BY t."device_id", t."ts_time" ASC').strip()
            logger.info(
                "Executing query with %s devices...",
                len(device_filter) if device_filter else "ALL",
            )
            df = pd.read_sql_query(query, conn, params=base_params)
            fetch_failure_reason = None
            if df.empty:
                total_rows, null_stats = fetch_null_report(conn, base_conditions, base_params, required_columns)
                log_null_report(total_rows, null_stats, context="(no mode filter)", as_error=True)
                fetch_failure_reason = classify_empty_result(total_rows, null_stats)

        if df.empty:
            logger.error("No records returned from the database. Aborting pipeline.")
            if for_api:
                return False, fetch_failure_reason
            sys.exit(1)

        df.to_parquet(paths.RAW_DATA_FILE, engine="pyarrow", compression="snappy", index=False)
        logger.info("Success! Data saved to %s", os.path.abspath(paths.RAW_DATA_FILE))
        logger.info("Total records processed: %d", len(df))
        logger.info(
            "Memory usage: %.2f MB",
            df.memory_usage(deep=True).sum() / 1024**2,
        )
        return True, None

    except Exception as e:
        logger.error("Error during migration: %s", e)
        if for_api:
            raise
        sys.exit(1)
    finally:
        if conn is not None:
            conn.close()


def prepare_and_fetch_data(
    start_day: str,
    end_day: str,
    paths: Paths,
    device_filter: list[str],
    column_filter: bool = True,
    *,
    for_api: bool = False,
) -> tuple[bool, str | None]:
    """
    Single function to call instead of fetch_and_consolidate_data directly.
    Handles date formatting, reads columns_config from paths, and calls fetch_and_consolidate_data.
    """
    start_time = f"{start_day} 00:00:00"
    end_time = f"{end_day} 23:59:59"
    columns_config = get_columns_from_config(paths.CONFIG_FILE)
    return fetch_and_consolidate_data(
        start_time,
        end_time,
        device_filter,
        column_filter,
        columns_config,
        paths,
        for_api=for_api,
    )


if __name__ == "__main__":
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    )
    args = parse_args()
    devices: list[str] = args.devices
    device_mode = ConfigReader(Paths.MODE_CONFIG_FILE).get_device_mode()
    paths = Paths.initialize(
        devices=devices,
        model_label=args.model_label,
        start_date=args.start,
        end_date=args.end,
        device_mode=device_mode,
    )
    save_data_configs(args, paths)
    column_filter = args.column_filter if args.column_filter else False
    prepare_and_fetch_data(args.start, args.end, paths, devices, column_filter)

    run_split_or_copy(args, paths)
