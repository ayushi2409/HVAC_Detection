"""Daily batch job: refresh ai_fdd.devices.has_active_call_flags from the last 30 days of telemetry.

Usage:
    python scripts/update_has_active_call_flags.py
    python scripts/update_has_active_call_flags.py --lookback-days 30
"""

import argparse
import logging
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from config.logging_config import setup_logging
from config.settings import ENV_DB_CONFIG
from src.utils.db.connection import connect_db

DEFAULT_LOOKBACK_DAYS = 30
BATCH_SIZE = 5

time_stamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
setup_logging(f"update_has_active_call_flags_{time_stamp}.log")
logger = logging.getLogger("pulse.call_flags")

# setup_logging() intentionally writes to file only (see its docstring). This
# script is run interactively/manually, so also mirror its log lines to the
# terminal via a console handler on this script's own logger.
_console_handler = logging.StreamHandler(sys.stdout)
_console_handler.setFormatter(logging.Formatter("%(asctime)s | %(levelname)s | %(message)s", datefmt="%Y-%m-%d %H:%M:%S"))
logger.addHandler(_console_handler)

# Single scan of ai_fdd.telemetry_data restricted to one batch of device_ids:
# aggregates per-device stats (total records, cool/heat true counts) and the
# resulting has_active_call_flags value, updates ai_fdd.devices in place, and
# reports one row per device with whether it was actually updated - no
# separate COUNT/stats query needed.
UPDATE_QUERY = """
    WITH agg AS (
        SELECT
            device_id,
            COUNT(*) AS total_records,
            COUNT(*) FILTER (WHERE call_for_cool) AS cool_true_count,
            COUNT(*) FILTER (WHERE call_for_heat) AS heat_true_count,
            (
                COUNT(*) FILTER (WHERE call_for_cool) > 0
                OR
                COUNT(*) FILTER (WHERE call_for_heat) > 0
            ) AS has_active_call_flags
        FROM ai_fdd.telemetry_data
        WHERE device_id IN %s
          AND ts_time >= NOW() - INTERVAL '1 day' * %s
        GROUP BY device_id
    ),
    updated AS (
        UPDATE ai_fdd.devices d
        SET has_active_call_flags = agg.has_active_call_flags
        FROM agg
        WHERE d.device_id = agg.device_id
          AND d.has_active_call_flags IS DISTINCT FROM agg.has_active_call_flags
        RETURNING d.device_id
    )
    SELECT
        agg.device_id,
        agg.total_records,
        agg.cool_true_count,
        agg.heat_true_count,
        agg.has_active_call_flags,
        (agg.device_id IN (SELECT device_id FROM updated)) AS was_updated
    FROM agg
    ORDER BY agg.device_id
"""


def get_recent_telemetry_device_ids(lookback_days: int, db_config) -> list[str]:
    """Distinct device_ids with at least one telemetry row in the lookback window."""
    conn = connect_db(db_config)
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT DISTINCT device_id
            FROM ai_fdd.telemetry_data
            WHERE ts_time >= NOW() - INTERVAL '1 day' * %s
            ORDER BY device_id
            """,
            (lookback_days,),
        )
        return [row[0] for row in cursor.fetchall()]
    finally:
        conn.close()


def update_device_batch(batch: list[str], lookback_days: int, db_config) -> tuple[int, int]:
    """Run UPDATE_QUERY for one batch of device_ids; logs per-device stats and returns (devices_processed, devices_updated)."""
    conn = connect_db(db_config)
    try:
        cursor = conn.cursor()
        cursor.execute(UPDATE_QUERY, (tuple(batch), lookback_days))
        rows = cursor.fetchall()
        conn.commit()
        for device_id, total_records, cool_true_count, heat_true_count, has_active_call_flags, was_updated in rows:
            logger.info(
                "%s: total_records=%d, cool_true=%d, heat_true=%d, has_active_call_flags=%s, updated=%s",
                device_id,
                total_records,
                cool_true_count,
                heat_true_count,
                has_active_call_flags,
                was_updated,
            )
        devices_processed = len(rows)
        devices_updated = sum(1 for row in rows if row[5])
        return devices_processed, devices_updated
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def update_has_active_call_flags(lookback_days: int, db_config) -> None:
    """Process all devices with recent telemetry, in small batches to limit load per statement."""
    start = datetime.now().replace(microsecond=0)
    device_ids = get_recent_telemetry_device_ids(lookback_days, db_config)
    total_devices = len(device_ids)
    total_processed = 0
    total_updated = 0
    batches_failed = 0
    total_batches = -(-total_devices // BATCH_SIZE)  # ceil division

    for batch_start in range(0, total_devices, BATCH_SIZE):
        batch = device_ids[batch_start : batch_start + BATCH_SIZE]
        batch_num = batch_start // BATCH_SIZE + 1
        logger.info("Processing device batch %d: %s", batch_num, batch)
        try:
            devices_processed, devices_updated = update_device_batch(batch, lookback_days, db_config)
            total_processed += devices_processed
            total_updated += devices_updated
            logger.info("Completed batch %d (%d devices, %d updated)", batch_num, len(batch), devices_updated)
        except Exception as e:
            batches_failed += 1
            logger.error("Failed processing batch %d %s: %s", batch_num, batch, e, exc_info=True)
            continue

    end = datetime.now().replace(microsecond=0)
    if total_batches and batches_failed == total_batches:
        status = "FAILED"
    elif batches_failed:
        status = "PARTIAL"
    else:
        status = "SUCCESS"
    logger.info(
        "Status=%s | DevicesProcessed=%d | DevicesUpdated=%d | BatchesFailed=%d | Date=%s | StartTime=%s | EndTime=%s | Duration=%ds",
        status,
        total_processed,
        total_updated,
        batches_failed,
        start.date(),
        start.strftime("%H:%M:%S"),
        end.strftime("%H:%M:%S"),
        (end - start).seconds,
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Refresh ai_fdd.devices.has_active_call_flags from recent telemetry")
    parser.add_argument("--lookback-days", type=int, default=DEFAULT_LOOKBACK_DAYS)
    args = parser.parse_args()

    update_has_active_call_flags(args.lookback_days, ENV_DB_CONFIG)


if __name__ == "__main__":
    main()
