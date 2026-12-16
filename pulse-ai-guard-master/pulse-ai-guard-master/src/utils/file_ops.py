"""Generate, copy, or extend data/config files. Used by db_to_parquet and pipeline."""
import argparse
import logging
import os
import shutil
from typing import Literal

from config.paths import Paths
from src.data_splitter import DataSplitter

logger = logging.getLogger(__name__)


def save_data_configs(args: argparse.Namespace, paths: Paths) -> None:
    """Write command args to data_configs.txt."""
    lines = [
        "# fetch_db_data.py command args (saved when script was run)",
        f"start={args.start}",
        f"end={args.end}",
        f"devices={','.join(args.devices) if args.devices else 'all'}",
        f"model_label={paths.MODEL_LABEL}",
        f"device_scope={paths.DEVICE_SCOPE}",
    ]
    with open(paths.DATA_CONFIGS_FILE, "w") as f:
        f.write("\n".join(lines) + "\n")
    logger.info("Command args saved to %s", os.path.abspath(paths.DATA_CONFIGS_FILE))


def copy_raw_to_train_or_validate(
    paths: Paths,
    target: Literal["train", "validate"],
) -> None:
    """Copy raw_data.parquet to train.parquet or validate.parquet. No-op if raw missing."""
    raw_file = paths.RAW_DATA_FILE
    if not raw_file.exists():
        logger.warning("Skipping copy: raw_data.parquet not found (run fetch first)")
        return
    dest = paths.TRAIN_DATA_FILE if target == "train" else paths.VALIDATE_DATA_FILE
    shutil.copy2(raw_file, dest)
    logger.info("Copied %s -> %s", raw_file.name, dest.name)


def run_split_or_copy(
    args: argparse.Namespace,
    paths: Paths,
) -> None:
    """If --split: run DataSplitter to produce train/validate/test. Else: copy raw to train or validate."""
    if args.split:
        split_ratio = tuple(args.split_ratio)
        logger.info("Splitting data with ratio %s", split_ratio)
        splitter = DataSplitter(paths, split_ratio=split_ratio)
        splitter.split_data()
    else:
        copy_raw_to_train_or_validate(paths, args.no_split_copy)
