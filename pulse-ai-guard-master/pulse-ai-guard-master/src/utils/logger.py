import shutil
from datetime import datetime
from pathlib import Path

from config.paths import Paths


def _hierarchical_output_dir(
    base: Path,
    model_name: str,
    when: datetime | None = None,
    paths: Paths | None = None,
) -> Path:
    """Build output path scoped by model, device scope, and model label."""
    if when is None:
        when = datetime.now()
    month_dir = when.strftime("%B_%Y")  # e.g. February_2025
    date_dir = when.strftime("%Y-%m-%d")  # e.g. 2025-02-25
    time_dir = when.strftime("%H_%M")  # e.g. 14_30
    if paths is None:
        return base / month_dir / model_name / date_dir / time_dir
    return base / month_dir / model_name / paths.DEVICE_SCOPE / paths.MODEL_LABEL / date_dir / time_dir


def _copy_run_artifacts(out_dir: Path, paths: Paths) -> None:
    """Copy RAW_DATA_FILE, CONFIG_FILE, data_configs.txt, scripts/ (with fetch_db_data.py), and src/ into out_dir if they exist."""
    for src in (paths.RAW_DATA_FILE, paths.CONFIG_FILE, paths.DATA_CONFIGS_FILE):
        if src.exists():
            dest = out_dir / src.name
            shutil.copy2(src, dest)
            print(f"Copied {src.name} to {out_dir}")
    if paths.FETCH_DB_SCRIPT.exists():
        scripts_dir = out_dir / "scripts"
        scripts_dir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(paths.FETCH_DB_SCRIPT, scripts_dir / paths.FETCH_DB_SCRIPT.name)
        print(f"Copied scripts/{paths.FETCH_DB_SCRIPT.name} to {out_dir}")
    if paths.SRC_DIR.exists():
        dest_src = out_dir / "src"
        shutil.copytree(
            paths.SRC_DIR,
            dest_src,
            ignore=shutil.ignore_patterns("__pycache__", "*.pyc"),
            dirs_exist_ok=True,
        )
        print(f"Copied src/ to {out_dir}")


class Logger:
    """Collects lines and flushes them to console + an output file."""

    def __init__(
        self,
        label: str,
        model_name: str,
        run_datetime: datetime,
        paths: Paths,
    ):
        self._label = label
        self._model_name = model_name
        self._run_datetime = run_datetime
        self._lines: list[str] = []
        self._paths = paths

    def log(self, message: str = "") -> None:
        """Print to console and buffer the line for the report file."""
        print(message)
        self._lines.append(message)

    def section(self, title: str, width: int = 60, char: str = "=") -> None:
        self.log(char * width)
        self.log(title)
        self.log(char * width)

    def blank(self) -> None:
        self.log("")

    def get_text(self) -> str:
        return "\n".join(self._lines)

    def save(self, label_override: str = "") -> str:
        """Write the buffered report to outputs/<month>/<model>/<date>/<HH_MM>/<label>_<timestamp>.txt."""
        when = self._run_datetime if self._run_datetime is not None else datetime.now()
        out_dir = _hierarchical_output_dir(self._paths.OUTPUT_DIR, self._model_name, when, self._paths)
        out_dir.mkdir(parents=True, exist_ok=True)
        ts = when.strftime("%Y%m%d_%H%M%S")
        label = label_override or self._label
        filename = f"{label}_{ts}.txt"
        filepath = out_dir / filename
        with open(filepath, "w") as f:
            f.write(self.get_text())
        print(f"Output saved to {filepath}")
        _copy_run_artifacts(out_dir, self._paths)
        return str(filepath)

    def clear(self) -> None:
        self._lines.clear()
