import time
import xml.etree.ElementTree as ET
from typing import Dict, List, Any

import pandas as pd

from config.paths import Paths
from config.config_reader import ConfigReader
from src.data_formatter import format_telemetry_rows
from src.variables import get_variable, BaseVariable


class Telemetry:
    """Reads variable definitions from config.xml and applies them to each record."""

    def __init__(self, variable_definition_elements: List[ET.Element], paths: Paths):
        self.engines: List[BaseVariable] = []
        self._event_counter = 0
        self.paths = paths
        self.config_file = paths.CONFIG_FILE
        for element in variable_definition_elements:
            self.engines.append(get_variable(element))

    def on_telemetry_event(self, raw_data: Dict[str, str | float | None]) -> Dict[str, str | float | None]:
        device_id = raw_data.get("device_id")
        readable_time = time.strftime("%Y%m%d_%H%M%S")
        self._event_counter += 1
        event_id = f"{device_id}_{readable_time}_{self._event_counter}"

        timestamp = raw_data.get("timestamp", "")
        processed_vars: Dict[str, Any] = {
            "device_id": device_id,
            "event_id": event_id,
            "timestamp": timestamp,
        }
        for engine in self.engines:
            var_name = getattr(engine, "key", engine.__class__.__name__)
            processed_vars[var_name] = engine.get_result(device_id, raw_data, event_id)

        return processed_vars


def load_data(data_path: str, paths: Paths) -> List[Dict[str, Any]]:
    """Read a parquet file and return cleaned records via data_formatter."""
    path = data_path or str(paths.RAW_DATA_FILE)
    df = pd.read_parquet(path)
    return format_telemetry_rows(df)


def build_telemetry(paths: Paths) -> Telemetry:
    reader = ConfigReader(paths.CONFIG_FILE)
    return Telemetry(reader.get_variable_config_elements(), paths)


def process_records(records: List[Dict[str, str | float | None]], telemetry: Telemetry) -> List[Dict[str, str | float | None]]:
    """Run each record through the telemetry engine to produce model-ready features."""
    return [telemetry.on_telemetry_event(r) for r in records]
