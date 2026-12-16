import argparse
import sys
from datetime import datetime
from pathlib import Path

# Repo root on path so `src.*` and top-level `config` resolve (avoids shadowing by a
# third-party `models` package in site-packages when the project root is on sys.path).
_ROOT = Path(__file__).resolve().parents[1]
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

from src.models.model_manager import available_models, execute
from config.config_reader import ConfigReader
from config.paths import Paths

# ── CLI ──────────────────────────────────────────────────────


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Pulse AI Guard — Anomaly Detection Pipeline",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=("examples:\n" "  python main.py train    --model random_forest\n" "  python main.py validate --model random_forest\n" "  python main.py test     --model xgboost --data /path/to/test.parquet\n"),
    )
    parser.add_argument(
        "command",
        choices=["train", "validate", "test"],
        help="Action to perform",
    )
    parser.add_argument(
        "--model",
        choices=available_models(),
        default="random_forest",
        help="Model type (default: random_forest)",
    )
    parser.add_argument(
        "--data",
        default=None,
        help="Path to data parquet. Defaults to the scoped train/validate/test parquet for this run.",
    )
    parser.add_argument(
        "--threshold",
        type=float,
        default=0.48,
        help="Alert probability threshold (default: 0.48)",
    )
    parser.add_argument(
        "--run-datetime",
        type=str,
        default=None,
        metavar="ISO8601",
        help=("Shared run timestamp (e.g. from run_pipeline.sh) so train/validate/test " "use the same output folder. Format: YYYY-MM-DDTHH:MM:SS or ISO with timezone."),
    )
    parser.add_argument(
        "--devices",
        nargs="*",
        default=None,
        help="Device ID(s) to fetch (e.g. P53059 P53074). Omit to fetch all devices.",
    )
    parser.add_argument(
        "--model-label",
        type=str,
        default=None,
        help="Scoped training label such as 15d, 180d, or 365d. Passed from the outer pipeline.",
    )
    return parser.parse_args()


def _parse_run_datetime(value: str | None) -> datetime:
    """Parse --run-datetime from pipeline (ISO format); fallback to now()."""
    if not value:
        return datetime.now()
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return datetime.now()


def main():
    args = parse_args()
    device_mode = ConfigReader(Paths.MODE_CONFIG_FILE).get_device_mode()
    paths = Paths.initialize(devices=args.devices, model_label=args.model_label, device_mode=device_mode)
    if args.data is None:
        args.data = str(paths.TRAIN_DATA_FILE)
    run_datetime = _parse_run_datetime(args.run_datetime)
    execute(args, run_datetime, paths)


if __name__ == "__main__":
    main()
