import pathlib
from typing import List, Dict, Any

import pandas as pd

SNAPSHOT_PHASES = ("train", "validate")


def snapshot_path(data_dir: pathlib.Path, model_name: str, phase: str) -> pathlib.Path:
    return data_dir / f"{model_name}_{phase}_snapshot.txt"


def save_snapshot(
    data: List[Dict[str, Any]],
    phase: str,
    data_dir: pathlib.Path,
    model_name: str,
    preview_rows: int = 10,
) -> pathlib.Path:
    """Save data to a readable table file for inspection (overwrites previous snapshot)."""
    df = pd.DataFrame(data)
    df.index = range(1, len(df) + 1)
    df.index.name = "#"

    path = snapshot_path(data_dir, model_name, phase)
    with pd.option_context(
        "display.max_columns", None, "display.width", 300, "display.max_colwidth", 30
    ):
        path.write_text(df.to_string() + "\n")

    label = phase.capitalize()
    print(f"\n{'=' * 60}")
    print(f" {label} Data Snapshot  ({len(df)} rows x {len(df.columns)} cols)")
    print(f" Saved to: {path}")
    print(f"{'=' * 60}")
    with pd.option_context(
        "display.max_columns", None, "display.width", 200, "display.max_colwidth", 18
    ):
        print(df.head(preview_rows).to_string())
    if len(df) > preview_rows:
        print(f"  ... {len(df) - preview_rows} more rows not shown ...")
    print()
    return path


def reset_snapshots(data_dir: pathlib.Path, model_name: str) -> None:
    """Remove all prior snapshot files so stale data is never left behind."""
    for phase in SNAPSHOT_PHASES:
        path = snapshot_path(data_dir, model_name, phase)
        if path.exists():
            path.unlink()
