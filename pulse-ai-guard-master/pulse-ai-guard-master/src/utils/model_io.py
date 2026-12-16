"""Save/load for regression models (e.g. random forest regressor)."""

import io
import logging
from pathlib import Path
from typing import Any, Dict, List, Sequence

import joblib

from config.paths import Paths
from config.model_constants import CACHE_MODEL_LABEL
from src.extensions import cache

logger = logging.getLogger(__name__)


def assert_model_has_targets(required: Sequence[str], available: Sequence[str]) -> None:
    """Raise if any required target column is missing from trained artifacts."""

    available_set = set(available)
    for name in required:
        if name not in available_set:
            raise ValueError(f"Model not available for target variable: {name}")


def _normalize_rf_regressor_payload(data: Dict[str, Any]) -> Dict[str, Any]:
    if "models_by_target" in data and "target_keys" in data:
        return {
            "models_by_target": dict(data["models_by_target"]),
            "target_keys": list(data["target_keys"]),
            "feature_keys": data["feature_keys"],
            "alert_threshold": data["alert_threshold"],
        }
    if "model_spc" in data and "model_llpc" in data:
        return {
            "models_by_target": {"spc_1": data["model_spc"], "llpc_1": data["model_llpc"]},
            "target_keys": ["spc_1", "llpc_1"],
            "feature_keys": data["feature_keys"],
            "alert_threshold": data["alert_threshold"],
        }
    raise ValueError("Unrecognized random forest regressor bundle format.")


def set_rf_bundle_to_cache(bundle_id: str, bundle_dict: Dict[str, Any]) -> bool:
    """
    Call this immediately after a model finishes training.
    It overwrites any existing bundle for this ID.
    """
    cache_key = bundle_id
    # timeout=0 means it stays in RAM until the server restarts
    # or until this key is overwritten by a new set() call.
    try:
        cache.set(cache_key, bundle_dict, timeout=0)
        print(f"Cache Updated: Bundle {bundle_id} is now in RAM.")
        return True
    except Exception:
        logger.warning(
            "Could not cache RF bundle for %s; continuing without cache.",
            bundle_id,
            exc_info=True,
        )
        return False


def rf_regressor_bundle_bytes(
    models_by_target: Dict[str, Any],  # uses random forest regressor
    target_keys: List[str],
    feature_keys: List[str],
    alert_threshold: float,
    device_id: str,
    label: str,
    *,
    device_mode: str | None = None,
) -> bytes:
    buf = io.BytesIO()
    bundle_dict = {
        "models_by_target": models_by_target,
        "target_keys": list(target_keys),
        "feature_keys": feature_keys,
        "alert_threshold": alert_threshold,
    }
    joblib.dump(bundle_dict, buf)
    if label in CACHE_MODEL_LABEL:
        mode_part = (device_mode or "idle").strip().lower()
        if mode_part not in ("cool", "heat", "idle"):
            mode_part = "idle"
        set_rf_bundle_to_cache(f"{device_id}_{label}_{mode_part}", bundle_dict)
    return buf.getvalue()


def load_rf_regressor_model(
    paths: Paths,
    model_name: str,
    joblib_path: str | Path | None = None,
) -> Dict[str, Any]:
    path = Path(joblib_path) if joblib_path is not None else paths.MODELS_DIR / f"{model_name}.joblib"
    if not path.is_file():
        raise FileNotFoundError(f"No trained model at {path}. Run 'train' first.")
    return _normalize_rf_regressor_payload(joblib.load(path))


def get_rf_bundle_from_cache(bundle_id: str) -> dict[str, Any] | None:
    """
    Retrieves the dictionary from RAM. Returns None if not found.
    """
    cache_key = bundle_id
    try:
        bundle_dict = cache.get(cache_key)
    except Exception:
        logger.warning(
            "Could not read RF bundle from cache for %s; treating as miss.",
            bundle_id,
            exc_info=True,
        )
        bundle_dict = None

    if bundle_dict:
        print(f"Cache Hit: Retrieved {bundle_id}")
    else:
        print(f"Cache Miss: {bundle_id} not found in RAM.")

    return bundle_dict
