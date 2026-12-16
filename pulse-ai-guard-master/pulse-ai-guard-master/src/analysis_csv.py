"""
Append a row to analysis_<target_name(s)>.csv in DATA_DIR when running train/validate
with a single device_id (from data_configs.txt). Create the file with header if it does not exist.

The basename matches configured model targets (display names, joined with ``_`` when
there are multiple), consistent with ``top_errors_<display_name>.csv`` naming.

Files are written with the standard library csv writer (comma-delimited, quoted as needed)
so they open correctly in Excel and other tools.
"""

import csv
from pathlib import Path
from typing import Mapping

from config.paths import Paths
from config.config_reader import ConfigReader


def _analysis_header_columns(reader: ConfigReader) -> list[str]:
    cols = ["device_id", "start date", "end date"]
    for target_key, _ in reader.get_model_target_config():
        p = reader.target_metric_prefix(target_key)
        cols.extend([f"std. dev. {p}", f"avg {p}", f"3σ {p}"])
    cols.extend(["number of records", "LLM outlier summary", "label"])
    return cols


def _parse_rows(csv_path: Path) -> list[list[str]]:
    """Read all rows (header + data) from an existing CSV."""
    if not csv_path.exists():
        return []
    with open(csv_path, newline="") as f:
        reader = csv.reader(f)
        return [[cell.strip() for cell in row] for row in reader if row]


def _write_csv(csv_path: Path, rows: list[list[str]]) -> None:
    """Write all rows using the standard CSV format."""
    if not rows:
        return
    with open(csv_path, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerows(rows)


def _read_data_configs(paths: Paths) -> tuple[str, str, list[str]]:
    """
    Read data_configs.txt. Return (start_date, end_date, device_ids).
    device_ids is ["all"] when devices is unset/all, otherwise the explicit list.
    Raises FileNotFoundError when data_configs.txt is missing from DATA_DIR.
    """
    config_file = paths.DATA_CONFIGS_FILE
    if not config_file.exists():
        raise FileNotFoundError(f"Required config file not found: {config_file}")
    start_date = ""
    end_date = ""
    devices_value = ""
    with open(config_file) as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            if "=" in line:
                key, _, value = line.partition("=")
                key = key.strip().lower()
                value = value.strip()
                if key == "start":
                    start_date = value
                elif key == "end":
                    end_date = value
                elif key == "devices":
                    devices_value = value
    if not devices_value or devices_value.lower() in ("all", "none"):
        return (start_date, end_date, ["all"])
    device_ids = [d.strip() for d in devices_value.split(",") if d.strip()]
    if not device_ids:
        return (start_date, end_date, ["all"])
    return (start_date, end_date, device_ids)


def append_analysis_row(
    paths: Paths,
    label: str,
    n_records: int,
    metrics: Mapping[str, float],
    *,
    llm_summary: str | None = None,
) -> None:
    """
    Append one row per device to DATA_DIR/analysis_<target>.csv (target display
    name(s) from config, same style as top-errors CSVs). Create the file with
    header if it does not exist.

    ``metrics`` uses the same keys as train/validate summaries: for each target
    prefix ``p`` (from ``ConfigReader.target_metric_prefix``), expect
    ``residual_std_{p}``, ``avg_{p}``, and ``{p}_3sigma`` when available.

    When devices is "all"/none a single row with device_id="all" is written.
    When multiple devices are configured, one row per device is written.

    The entire file is rewritten each time a row is appended so the file stays consistent.
    """
    config = _read_data_configs(paths)
    start_date, end_date, device_ids = config

    reader = ConfigReader(paths.CONFIG_FILE)
    target_parts = [display for _, display in reader.get_model_target_config()]
    target_basename = "_".join(target_parts) if target_parts else "model"
    csv_path = paths.DATA_DIR / f"analysis_{target_basename}.csv"
    paths.DATA_DIR.mkdir(parents=True, exist_ok=True)

    header = _analysis_header_columns(reader)

    rows = _parse_rows(csv_path)
    if not rows:
        rows.append(header)
    elif rows[0] != header:
        print(f"[analysis_csv] Skipping append: analysis CSV header does not match current " f"config targets (delete or migrate {csv_path} to use the new column layout).")
        return

    m = dict(metrics)

    def _fmt(val: float | None) -> str:
        return "" if val is None else f"{val:.6f}"

    def _metric_cells() -> list[str]:
        cells: list[str] = []
        for target_key, _ in reader.get_model_target_config():
            p = reader.target_metric_prefix(target_key)
            cells.append(_fmt(m.get(f"residual_std_{p}")))
            cells.append(_fmt(m.get(f"avg_{p}")))
            cells.append(_fmt(m.get(f"{p}_3sigma")))
        return cells

    summary_cell = (llm_summary or "").replace("\n", " ").strip()
    if len(summary_cell) > 4000:
        summary_cell = summary_cell[:3997] + "..."

    for device_id in device_ids:
        rows.append([device_id, start_date, end_date, *_metric_cells(), str(n_records), summary_cell, label])

    _write_csv(csv_path, rows)


def append_error_records_csv(
    csv_path: Path,
    columns: list[str],
    rows: list[dict],
) -> None:
    """
    Append error records to a CSV file.

    If the file already exists its rows are preserved and the new ``rows``
    are appended.  A header is written only when the file is first created.

    ``rows`` is a list of dicts whose keys match ``columns``.
    Floats are formatted to 6 decimal places; everything else is stringified.
    """
    if not rows:
        return

    def _fmt_val(val) -> str:
        if isinstance(val, float):
            return f"{val:.6f}"
        return str(val) if val is not None else ""

    csv_path.parent.mkdir(parents=True, exist_ok=True)

    existing = _parse_rows(csv_path)
    if not existing:
        existing.append(columns)

    for row in rows:
        existing.append([_fmt_val(row.get(col)) for col in columns])

    _write_csv(csv_path, existing)
