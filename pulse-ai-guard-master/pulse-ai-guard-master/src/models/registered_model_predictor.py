import logging
from argparse import Namespace
from datetime import datetime

from config.model_constants import MODEL_NAME, MODEL_THRESHOLD
from config.paths import SUPPORTED_MODEL_LABELS, Paths
from src.common_types import DeviceMode
from src.models.model_manager import execute
from src.utils.db import get_model_registry_for_device_and_mode

logger = logging.getLogger(__name__)


class RegisteredModelPredictor:
    def __init__(self, model_label: str, /) -> None:
        self.model_label = model_label

    def find_registry_rows(self, device_id: str, device_mode: DeviceMode, /) -> list[dict]:
        rows = get_model_registry_for_device_and_mode(device_id, self.model_label, device_mode=device_mode)
        if rows:
            return rows
        all_rows = get_model_registry_for_device_and_mode(device_id, self.model_label, device_mode=None)
        mode_path_segment = f"/{device_mode}/"
        path_matched = [row for row in all_rows if mode_path_segment in str(row.get("model_path") or "")]
        if path_matched:
            return path_matched
        return all_rows

    def run_prediction(
        self,
        device_id: str,
        device_mode: DeviceMode,
        registry_rows: list[dict],
        inline_record: dict,
        /,
    ) -> dict | None:
        logger.info("Running model prediction for device_id=%s, device_mode=%s", device_id, device_mode)
        latest_registry_row = registry_rows[0]
        model_path = latest_registry_row.get("model_path")
        if not model_path or not str(model_path).strip():
            raise ValueError("model_path missing for latest registry row")
        model_path = str(model_path).strip()

        model_label = latest_registry_row.get("label")
        if not model_label or model_label not in SUPPORTED_MODEL_LABELS:
            model_label = self.model_label

        model_paths = Paths.initialize(device_id=device_id, model_label=model_label, device_mode=str(device_mode))
        test_args = Namespace(
            command="test",
            model=MODEL_NAME,
            threshold=MODEL_THRESHOLD,
            devices=[device_id],
            data=str(model_paths.TEST_DATA_FILE),
        )
        prediction_results = execute(
            test_args,
            datetime.now(),
            model_paths,
            inline_raw_records=[inline_record],
            joblib_path=model_path,
        )
        return prediction_results[0] if prediction_results else None
