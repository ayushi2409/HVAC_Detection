import os
import pathlib
import re
from dataclasses import dataclass
from datetime import date
from typing import Sequence

from dotenv import load_dotenv


SUPPORTED_MODEL_LABELS = frozenset({"15d", "30d", "60d", "90d", "180d", "365d"})


def _resolve_output_dir(project_root: pathlib.Path) -> pathlib.Path:
    """Resolve the base output directory once after loading environment variables."""
    output_base = os.environ.get("PULSE_OUTPUT_BASE")
    if output_base:
        output_path = pathlib.Path(output_base).resolve()
        if output_path == pathlib.Path("/data"):
            return output_path / os.environ.get("USER", "mradul")
        return output_path
    return project_root


def _resolve_models_dir(project_root: pathlib.Path) -> pathlib.Path:
    """Resolve the base models directory once after loading environment variables."""
    models_base = os.environ.get("TRAINED_MODELS_BASE")
    if models_base:
        models_path = pathlib.Path(models_base).resolve()
        return models_path
    return project_root / "trained_models"


def _sanitize_path_segment(value: str) -> str:
    """Keep generated directory names filesystem-safe and stable."""
    sanitized = re.sub(r"[^A-Za-z0-9_.-]+", "_", value.strip())
    sanitized = sanitized.strip("._")
    return sanitized or "unknown"


def _normalize_devices(devices: Sequence[str] | None) -> list[str]:
    if not devices:
        return []
    normalized = []
    for device in devices:
        if device and device.strip():
            normalized.append(device.strip())
    return list(dict.fromkeys(normalized))


def _derive_model_label(start_date: str, end_date: str) -> str:
    """Derive enum-like labels from the outer date range, e.g. 15d, 180d, 365d."""
    start = date.fromisoformat(start_date)
    end = date.fromisoformat(end_date)
    delta_days = (end - start).days + 1
    if delta_days <= 0:
        raise ValueError(f"Unable to derive model label from start={start_date} and end={end_date}. " "End date must be on or after start date.")
    return f"{delta_days}d"


def _validate_model_label(model_label: str) -> str:
    if model_label not in SUPPORTED_MODEL_LABELS:
        supported = ", ".join(sorted(SUPPORTED_MODEL_LABELS, key=lambda label: int(label[:-1])))
        raise ValueError(f"Unsupported model label '{model_label}'. Choose one of: {supported}")
    return model_label


@dataclass(frozen=True)
class RunPathContext:
    device_scope: str
    model_label: str
    device_mode: str


def init_path_context(
    *,
    devices: Sequence[str] | None = None,
    device_id: str | None = None,
    model_label: str | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
    device_mode: str,
) -> RunPathContext:
    """
    Build the outermost run context used to scope data/model artifacts.

    When a label is not provided explicitly, derive it from the date range so
    the caller can initialize paths before any data extraction happens.
    """
    if device_id:
        normalized_devices = _normalize_devices([device_id])
    else:
        normalized_devices = _normalize_devices(devices)

    if not normalized_devices:
        device_scope = "all_devices"
    elif len(normalized_devices) == 1:
        device_scope = normalized_devices[0]
    else:
        device_scope = "__".join(normalized_devices)

    if model_label is None:
        if start_date is None or end_date is None:
            model_label = "unscoped"
        else:
            model_label = _derive_model_label(start_date, end_date)

    if model_label != "unscoped":
        model_label = _validate_model_label(model_label)

    return RunPathContext(
        device_scope=_sanitize_path_segment(device_scope),
        model_label=_sanitize_path_segment(model_label),
        device_mode=_sanitize_path_segment(device_mode),
    )


class Paths:
    PROJECT_ROOT = pathlib.Path(__file__).resolve().parent.parent
    load_dotenv(PROJECT_ROOT / ".env")

    SCRIPTS_DIR = PROJECT_ROOT / "scripts"
    SRC_DIR = PROJECT_ROOT / "src"
    CONFIG_DIR = PROJECT_ROOT / "config"
    BASE_DATA_DIR = PROJECT_ROOT / "data"
    BASE_MODELS_DIR = _resolve_models_dir(PROJECT_ROOT)
    BASE_OUTPUT_DIR = _resolve_output_dir(PROJECT_ROOT)
    FETCH_DB_SCRIPT = SCRIPTS_DIR / "fetch_db_data.py"
    CONFIG_FILE = CONFIG_DIR / "config.xml"
    MODE_CONFIG_FILE = CONFIG_DIR / "mode_config.xml"

    def __init__(self, context: RunPathContext):
        self.context = context
        self.DEVICE_SCOPE = self.context.device_scope
        self.MODEL_LABEL = self.context.model_label
        self.DEVICE_MODE = self.context.device_mode

        self.DATA_DIR = self.BASE_DATA_DIR / self.DEVICE_SCOPE / self.MODEL_LABEL
        self.MODELS_DIR = self.BASE_MODELS_DIR / self.DEVICE_SCOPE / self.DEVICE_MODE / self.MODEL_LABEL
        self.OUTPUT_DIR = self.BASE_OUTPUT_DIR

        self.CONFIG_FILE = self.CONFIG_DIR / "config.xml"
        if self.DEVICE_SCOPE not in ("all_devices", "shared"):
            device_config = self.BASE_MODELS_DIR / self.DEVICE_SCOPE / self.DEVICE_MODE / "config.xml"
            if device_config.is_file():
                self.CONFIG_FILE = device_config

        self.RAW_DATA_FILE = self.DATA_DIR / "raw_data.parquet"
        self.TRAIN_DATA_FILE = self.DATA_DIR / "train.parquet"
        self.VALIDATE_DATA_FILE = self.DATA_DIR / "validate.parquet"
        self.TEST_DATA_FILE = self.DATA_DIR / "test.parquet"
        self.DATA_CONFIGS_FILE = self.DATA_DIR / "data_configs.txt"

        self.ensure_dirs()

    @classmethod
    def initialize(
        cls,
        *,
        devices: Sequence[str] | None = None,
        device_id: str | None = None,
        model_label: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        device_mode: str,
    ) -> "Paths":
        """Create a scoped Paths instance from the outer run configuration."""
        context = init_path_context(
            devices=devices,
            device_id=device_id,
            model_label=model_label,
            start_date=start_date,
            end_date=end_date,
            device_mode=device_mode,
        )
        return cls(context)

    def ensure_dirs(self) -> None:
        """Create run-scoped directories if they don't exist."""
        for folder in [self.DATA_DIR, self.MODELS_DIR, self.OUTPUT_DIR]:
            folder.mkdir(parents=True, exist_ok=True)
