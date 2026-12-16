from typing import TypeAlias

TrainValidateMetrics: TypeAlias = dict[str, float]

METADATA_KEYS = {"device_id", "event_id", "timestamp"}
METADATA_KEYS_ORDERED = ["device_id", "event_id", "timestamp"]

MODEL_NAME = "random_forest_regressor"
MODEL_LABEL = "15d"
MODEL_THRESHOLD = 0.48

RETRAIN_INTERVAL_DAYS = 15

CACHE_MODEL_LABEL = [MODEL_LABEL]

RF_REGRESSOR_PARAMS = {
    "n_estimators": 80,
    "max_depth": 6,
    "min_samples_leaf": 20,
    "ccp_alpha": 0.0001,
    "random_state": 42,
    "n_jobs": -1,
}
