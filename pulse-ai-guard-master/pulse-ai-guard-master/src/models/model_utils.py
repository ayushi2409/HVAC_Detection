from typing import List, Dict, Any
import numpy as np
import joblib
from typing import List, Dict, Any, Tuple
import numpy as np
from sklearn.utils import resample
from config.paths import Paths


def save_model(model_name: str, clf, feature_names: List[str], threshold: float, paths: Paths) -> str:
    paths.MODELS_DIR.mkdir(parents=True, exist_ok=True)
    path = paths.MODELS_DIR / f"{model_name}.joblib"
    joblib.dump(
        {"clf": clf, "feature_names": feature_names, "alert_threshold": threshold},
        path,
    )
    return str(path)


def load_model(model_name: str, paths: Paths) -> Dict[str, Any]:
    path = paths.MODELS_DIR / f"{model_name}.joblib"
    if not path.exists():
        raise FileNotFoundError(f"No trained model at {path}. Run 'train' first.")
    return joblib.load(path)


# ── Feature Extraction ──────────────────────────────────────


def prepare_raw_features(records: List[Dict[str, Any]]) -> Tuple[List[str], np.ndarray]:
    """Discover numeric feature names while excluding target-like columns."""
    all_keys: set = set()
    for rec in records:
        all_keys.update(rec.keys())

    feature_names = sorted(k for k in all_keys if "target" not in k.lower())

    numeric_features = []
    for name in feature_names:
        for rec in records:
            val = rec.get(name)
            if val is not None:
                if isinstance(val, (int, float, bool)):
                    numeric_features.append(name)
                break

    return numeric_features, build_matrix(numeric_features, records)


def prepare_features_from_names(feature_names: List[str], records: List[Dict[str, Any]]) -> np.ndarray:
    """Build feature matrix using predetermined feature names (for validate/test consistency)."""
    return build_matrix(feature_names, records)


def build_matrix(feature_names: List[str], records: List[Dict[str, Any]]) -> np.ndarray:
    matrix = np.zeros((len(records), len(feature_names)))
    for i, rec in enumerate(records):
        for j, name in enumerate(feature_names):
            val = rec.get(name, 0.0)
            if isinstance(val, bool):
                matrix[i, j] = 1.0 if val else 0.0
            elif isinstance(val, (int, float)):
                matrix[i, j] = float(val)
    return matrix


def to_row(feature_names: List[str], variables: dict[str, float]) -> np.ndarray:
    row = np.zeros((1, len(feature_names)))
    for j, name in enumerate(feature_names):
        val = variables.get(name, 0.0)
        if isinstance(val, bool):
            row[0, j] = 1.0 if val else 0.0
        elif isinstance(val, (int, float)):
            row[0, j] = float(val)
    return row
