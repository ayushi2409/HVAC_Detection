"""Sliding-window bulk train/validate using `ModelTrainer` and `config/bulk_analysis_config.py`."""

from __future__ import annotations

import sys
from datetime import datetime
from pathlib import Path

_ROOT = Path(__file__).resolve().parent
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

from config.bulk_analysis_config import (
    DEVICE_IDS,
    NUM_WINDOWS,
    TRAIN_DURATION_DAYS,
    TRAIN_START_STR,
    VAL_DURATION_DAYS,
)
from config.model_constants import MODEL_NAME, MODEL_THRESHOLD
from src.train_model.model_trainer import ModelTrainer


def main() -> None:
    train_start = datetime.strptime(TRAIN_START_STR, "%Y-%m-%d").date()
    trainer = ModelTrainer(
        device_ids=DEVICE_IDS,
        model_name=MODEL_NAME,
        threshold=MODEL_THRESHOLD,
    )
    trainer.run_bulk_sliding_windows(
        train_start=train_start,
        train_duration_days=TRAIN_DURATION_DAYS,
        val_duration_days=VAL_DURATION_DAYS,
        num_windows=NUM_WINDOWS,
        devices=DEVICE_IDS,
    )
    print("Bulk sliding-window run finished.")


if __name__ == "__main__":
    main()
