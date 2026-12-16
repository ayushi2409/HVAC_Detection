"""DB-backed telemetry history lookups for the LLM/reporting pipeline.

Lives separately from ``outlier_detector`` (which is pure math/stats) and from
``data_formatter`` (which only owns row formatting) so that the only module that
depends on *both* the DB layer and the formatter is this one — keeping the rest
of the import graph one-directional.
"""

import logging
from datetime import timedelta
from pathlib import Path
from typing import Any

import pandas as pd
import pytz

from src.data_formatter import format_telemetry_rows
from src.utils.db.telemetry_db import fetch_telemetry_in_window

logger = logging.getLogger(__name__)


class TelemetryHistory:
    """Pulls recent telemetry rows from the DB around a given record's timestamp.
    Configure the lookback window once at construction time and reuse the
    instance for every outlier record in a run.
    """

    DEFAULT_WINDOW_MINUTES = 20

    def __init__(self, config_file: str | Path, window_minutes: int = DEFAULT_WINDOW_MINUTES) -> None:
        if window_minutes <= 0:
            raise ValueError(f"window_minutes must be positive, got {window_minutes}")
        self._config_file = config_file
        self._window_minutes = window_minutes

    @property
    def window_minutes(self) -> int:
        return self._window_minutes

    def get_past_thirty_minutes_data(self, rec: dict[str, Any]) -> str:
        device_id = (rec.get("device_id") or "").strip()
        if not device_id:
            return ""

        raw_ts = rec.get("timestamp")
        if raw_ts is None:
            logger.warning("get_past_thirty_minutes_data: record missing timestamp; device_id=%s", device_id)
            return ""
        rec_ts = pd.to_datetime(raw_ts)
        if pd.isna(rec_ts):
            logger.warning("get_past_thirty_minutes_data: record has invalid timestamp; device_id=%s", device_id)
            return ""
        if rec_ts.tzinfo is None:
            rec_ts = rec_ts.tz_localize(pytz.UTC)

        end_ts_utc = rec_ts.tz_convert(pytz.UTC).to_pydatetime()
        start_ts_utc = end_ts_utc - timedelta(minutes=self._window_minutes)

        raw_rows = fetch_telemetry_in_window(device_id, start_ts_utc, end_ts_utc, self._config_file)
        if not raw_rows:
            return ""

        formatted_rows = format_telemetry_rows(pd.DataFrame(raw_rows))
        if not formatted_rows:
            return ""

        return pd.DataFrame(formatted_rows).to_csv(index=False)
