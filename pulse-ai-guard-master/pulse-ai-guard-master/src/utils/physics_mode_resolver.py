import logging

import pandas as pd

from config.config_reader import ConfigReader
from config.paths import Paths
from config.types import DEFAULT_QUERY_FILTER, QueryFilterConfig
from src.common_types import DeviceMode
from src.utils.circuit_detection import infer_number_of_circuits_from_dataframe
from src.utils.db import get_physics_stable_since, update_physics_inferred_mode
from src.utils.mode_detector import ModeDetector

logger = logging.getLogger(__name__)


class PhysicsModeResolver:
    def __init__(self, device_id: str, /) -> None:
        self.device_id = device_id

    def load_query_filter_for_mode(self, mode_str: str, /) -> QueryFilterConfig:
        paths = Paths.initialize(device_id=self.device_id, device_mode=mode_str, model_label="unscoped")
        try:
            return ConfigReader(paths.CONFIG_FILE).get_query_filter()
        except Exception:
            return DEFAULT_QUERY_FILTER

    def resolve_mode(self, record: dict, telemetry_id: int | None, /) -> DeviceMode:
        n_circuits = infer_number_of_circuits_from_dataframe(pd.DataFrame([record]))

        cool_filter = self.load_query_filter_for_mode("cool")
        cool_detector = ModeDetector(cool_filter, DeviceMode.COOL)
        matches_cool_physics = cool_detector.matches_physics_cool(record, n_circuits)

        heat_filter = self.load_query_filter_for_mode("heat")
        heat_detector = ModeDetector(heat_filter, DeviceMode.HEAT)
        matches_heat_physics = heat_detector.matches_physics_heat(record)

        if matches_cool_physics:
            logger.info("Physics indicates cool mode: device_id=%s", self.device_id)
            inferred_mode = DeviceMode.COOL
        elif matches_heat_physics:
            logger.info("Physics indicates heat mode: device_id=%s", self.device_id)
            inferred_mode = DeviceMode.HEAT
        else:
            logger.info("Physics confirms idle (no active mode): device_id=%s", self.device_id)
            return DeviceMode.IDLE

        if telemetry_id:
            update_physics_inferred_mode(telemetry_id, str(inferred_mode))

        threshold_minutes = self.load_query_filter_for_mode(str(inferred_mode)).time_threshold

        elapsed_minutes = get_physics_stable_since(self.device_id, str(inferred_mode), threshold_minutes)
        if elapsed_minutes is None:
            logger.info("Physics stabilization started: device_id=%s mode=%s", self.device_id, inferred_mode)
            return DeviceMode.IDLE
        if elapsed_minutes >= threshold_minutes:
            logger.info(
                "Physics mode stable for %.1f mins: device_id=%s mode=%s",
                elapsed_minutes,
                self.device_id,
                inferred_mode,
            )
            return inferred_mode

        logger.info(
            "Physics stabilizing: device_id=%s mode=%s elapsed=%.1f/%.1f mins",
            self.device_id,
            inferred_mode,
            elapsed_minutes,
            threshold_minutes,
        )
        return DeviceMode.IDLE
