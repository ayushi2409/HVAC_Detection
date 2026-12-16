"""
Data Splitter — deterministic 60 / 20 / 20 split.

Reads raw_data.parquet once, writes train.parquet, validate.parquet,
test.parquet alongside it.  Subsequent calls are a no-op if the split
files already exist (delete them to force a re-split).
"""

import pandas as pd
from sklearn.model_selection import train_test_split
from config.paths import Paths
from typing import Tuple


class DataSplitter:
    def __init__(self, paths: Paths, split_ratio: Tuple[float, float, float] = (60, 20, 20)):
        self.seed = 42
        self.paths = paths
        self.source_path = paths.RAW_DATA_FILE
        self.force = True
        total = sum(split_ratio)
        self.split_ratio = (split_ratio[0] / total, split_ratio[1] / total, split_ratio[2] / total)

    def split_data(
        self,
    ) -> None:
        """Read the raw parquet and write three split files.

        Split ratios (random split, same seed):
            train    : split_ratio[0] %
            validate : split_ratio[1] %
            test     : split_ratio[2] %

        Parameters
        ----------
        split_ratio : Tuple[float, float, float]
            Defaults to (60, 20, 20).
        seed : int
            Defaults to 42.
        """
        src = self.source_path

        if not self.force and self.splits_exist():
            print("[split] Split files already exist — skipping (use force=True to regenerate)")
            return

        df = pd.read_parquet(src)

        train_frac, val_frac, test_frac = self.split_ratio
        rest_frac = val_frac + test_frac

        df_train, df_rest = train_test_split(
            df,
            test_size=rest_frac,
            random_state=self.seed,
            stratify=None,
        )

        test_of_rest = test_frac / rest_frac if rest_frac > 0 else 0.5
        df_validate, df_test = train_test_split(
            df_rest,
            test_size=test_of_rest,
            random_state=self.seed,
            stratify=None,
        )

        df_train.to_parquet(str(self.paths.TRAIN_DATA_FILE), index=False)
        df_validate.to_parquet(str(self.paths.VALIDATE_DATA_FILE), index=False)
        df_test.to_parquet(str(self.paths.TEST_DATA_FILE), index=False)

        print(
            f"[split] {len(df)} records → "
            f"train={len(df_train)}  validate={len(df_validate)}  test={len(df_test)}"
        )

    def get_split_path(self, command: str) -> str:
        """Return the parquet path for a given command (train / validate / test)."""
        mapping = {
            "train": str(self.paths.TRAIN_DATA_FILE),
            "validate": str(self.paths.VALIDATE_DATA_FILE),
            "test": str(self.paths.TEST_DATA_FILE),
        }
        if command not in mapping:
            raise ValueError(f"Unknown command '{command}'. Expected one of {list(mapping.keys())}")
        return mapping[command]

    def splits_exist(self) -> bool:
        return (
            self.paths.TRAIN_DATA_FILE.exists()
            and self.paths.VALIDATE_DATA_FILE.exists()
            and self.paths.TEST_DATA_FILE.exists()
        )
