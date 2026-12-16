"""Defaults for sliding-window bulk train/validate (see `bulk_analysis.py`)."""

from __future__ import annotations

# Devices to include — not read from the device table.
DEVICE_IDS: list[str] = ["P53062"]

# First training window start (inclusive, YYYY-MM-DD).
TRAIN_START_STR = "2025-09-01"
TRAIN_DURATION_DAYS = 15
VAL_DURATION_DAYS = 4
NUM_WINDOWS = 3


def label_for_duration(duration_days: int) -> str:
    return f"{duration_days}d"
