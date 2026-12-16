import logging
from pathlib import Path
from typing import Iterable
import xml.etree.ElementTree as ET

from config.types import DEFAULT_QUERY_FILTER, QueryFilterConfig
from src.common_types import DeviceMode

logger = logging.getLogger(__name__)


class ConfigReader:
    TARGET_SECTION_NAMES = ["TargetVariables"]

    def __init__(self, xml_path: str | Path):
        self.xml_path = Path(xml_path)
        self.root = ET.parse(str(self.xml_path)).getroot()

    @staticmethod
    def _unique(items: Iterable[str]) -> list[str]:
        seen: set[str] = set()
        ordered: list[str] = []
        for item in items:
            if item not in seen:
                seen.add(item)
                ordered.append(item)
        return ordered

    def get_variable_config_elements(self) -> list[ET.Element]:
        """
        Return variable definitions from the config.

        Supports both the new structure:
            <Configurations><VariableConfig>...</VariableConfig></Configurations>

        and the legacy structure where variable definitions live directly under
        the root element.
        """

        variable_config = self.root.find("VariableConfig")
        if variable_config is not None:
            return list(variable_config)
        return [child for child in self.root if child.tag != "ModelConfiguration"]

    def _iter_raw_variable_names(self, element: ET.Element) -> Iterable[str]:
        if element.tag == "Raw" and len(element) > 0:
            child = element[0]
            yield child.get("name", child.tag)
        for child in element:
            yield from self._iter_raw_variable_names(child)

    def get_variable_source_columns(self) -> list[str]:
        """Return raw telemetry columns needed to build configured variables."""

        return self._unique(name for element in self.get_variable_config_elements() for name in self._iter_raw_variable_names(element))

    def get_report_variable_keys(self) -> list[str]:
        """Columns listed under ``ReportVariables`` (fetch + reports only; not model features)."""

        container = self.root.find("ReportVariables")
        if container is None:
            return []
        keys = [child.get("name", child.tag) for child in container]
        return self._unique(keys)

    def get_model_target_keys(self, default_keys: Iterable[str] = ()) -> list[str]:
        """Return configured model target keys, or defaults when absent."""

        model_config = self.root.find("ModelConfiguration")
        if model_config is None:
            return list(default_keys)

        target_container = None
        for section_name in self.TARGET_SECTION_NAMES:
            target_container = model_config.find(section_name)
            if target_container is not None:
                break

        if target_container is None:
            return list(default_keys)

        configured_keys = [child.get("name", child.tag) for child in target_container]
        return self._unique(configured_keys or list(default_keys))

    def get_target_keys(self) -> list[str]:
        """Return configured target keys, or raise if none are defined."""

        keys = self.get_model_target_keys()
        if not keys:
            raise ValueError("No model target variables configured. Add <ModelConfiguration> with a " "<TargetVariables>  section in config.xml listing at " "least one target element, e.g. <llpc_1/>.")
        return keys

    @staticmethod
    def target_metric_prefix(target_key: str) -> str:
        """``llpc_1`` / ``spc_2`` -> ``llpc`` / ``spc`` for metric keys like ``avg_llpc``."""

        if "_" in target_key:
            head, tail = target_key.rsplit("_", 1)
            if tail.isdigit():
                return head
        return target_key

    @staticmethod
    def format_target_display_name(target_key: str) -> str:
        """Convert `llpc_1` to `LLPC-1` for logs and reports."""

        return target_key.replace("_", "-").upper()

    def get_model_target_config(
        self,
        default_keys: Iterable[str] = (),
    ) -> list[tuple[str, str]]:
        """Return `(target_key, display_name)` pairs for model training."""

        return [(target_key, self.format_target_display_name(target_key)) for target_key in self.get_model_target_keys(default_keys=default_keys)]

    @staticmethod
    def _coerce_mode(mode_text: str | None) -> DeviceMode:
        """Map the ``<Mode>`` text to one of the three modes (cool / heat / idle)."""
        cleaned = (mode_text or "").strip().lower()
        if not cleaned:
            return DeviceMode.IDLE
        try:
            return DeviceMode(cleaned)
        except ValueError:
            logger.warning("Unknown <Mode> %r in config; defaulting to %s", cleaned, DeviceMode.IDLE.value)
            return DeviceMode.IDLE

    def get_query_filter(self) -> QueryFilterConfig:
        """Return query-filter settings from ``<QueryFilter>``, with safe defaults."""
        query_filter = self.root.find("QueryFilter")
        if query_filter is None:
            return DEFAULT_QUERY_FILTER
        threshold_text = query_filter.findtext("TimeThreshold")
        number_of_records_text = query_filter.findtext("NumberOfRecords")
        pressure_delta = query_filter.findtext("PressureDeltaPsi")
        temperature_delta = query_filter.findtext("TemperatureDeltaF")
        total_amps_threshold = query_filter.findtext("TotalAmpsThreshold")
        watts_threshold = query_filter.findtext("WattsThreshold")
        return QueryFilterConfig(
            time_threshold=int(threshold_text.strip()) if threshold_text is not None else DEFAULT_QUERY_FILTER.time_threshold,
            number_of_records=int(number_of_records_text.strip()) if number_of_records_text is not None else DEFAULT_QUERY_FILTER.number_of_records,
            pressure_delta_psi=float(pressure_delta.strip()) if pressure_delta is not None else DEFAULT_QUERY_FILTER.pressure_delta_psi,
            temperature_delta_f=float(temperature_delta.strip()) if temperature_delta is not None else DEFAULT_QUERY_FILTER.temperature_delta_f,
            total_amps_threshold=float(total_amps_threshold.strip()) if total_amps_threshold is not None else DEFAULT_QUERY_FILTER.total_amps_threshold,
            watts_threshold=float(watts_threshold.strip()) if watts_threshold is not None else DEFAULT_QUERY_FILTER.watts_threshold,
        )

    def get_device_mode(self) -> DeviceMode:
        """Return the operating mode (cool / heat / idle); call with ``Paths.MODE_CONFIG_FILE``."""
        return self._coerce_mode(self.root.findtext("Mode"))

    def get_variables(self) -> list[str]:
        return self._unique(
            [
                *self.get_variable_source_columns(),
                *self.get_report_variable_keys(),
            ]
        )


def get_columns_from_config(xml_path: str | Path) -> list[str]:
    """Telemetry column names from config.xml (variables + model targets + script extras)."""
    try:
        return ConfigReader(xml_path).get_variables()
    except Exception as e:
        logger.error("Error parsing %s: %s", xml_path, e)
        return []
