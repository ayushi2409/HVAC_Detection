"""Payload validation for incoming API requests."""

import pandas as pd
import logging
from src.utils.circuit_detection import get_required_not_null_columns, infer_number_of_circuits_from_dataframe
from src.utils.sensor_fault import handle_sensor_fault

logger = logging.getLogger(__name__)


class PayloadValidator:
    """Validates the incoming API request payload (device_id + telemetry)."""

    def validate_non_negative_number(self, path: str, value, errors: list[str]) -> None:
        """Append an error if value is missing, non-numeric, or negative."""
        if value is None:
            errors.append(f"{path} is required")
        else:
            try:
                if float(value) < 0:
                    errors.append(f"{path} must be >= 0")
            except (TypeError, ValueError):
                errors.append(f"{path} must be a number")

    def validate_device_id(self, device_id, errors: list[str]) -> None:
        """Validate that device_id is a non-empty string."""
        if device_id is None or (isinstance(device_id, str) and not device_id.strip()):
            errors.append("device_id is required and cannot be empty")
        elif not isinstance(device_id, str):
            errors.append("device_id must be a string")

    def validate_calculated_values(self, telemetry: dict, errors: list[str]) -> None:
        """Validate telemetry.calculatedValues section."""
        cv = telemetry.get("calculatedValues")
        if not isinstance(cv, dict):
            errors.append("telemetry.calculatedValues must be a JSON object")
            return
        for field in ["callForCool", "callForHeat"]:
            val = cv.get(field)
            if val is None:
                errors.append(f"telemetry.calculatedValues.{field} is required")
            elif not isinstance(val, bool):
                errors.append(f"telemetry.calculatedValues.{field} must be a boolean")

    def validate_powerbi_measures(self, telemetry: dict, errors: list[str]) -> None:
        """Validate telemetry.powerbiMeasures and watts fields."""
        pbm = telemetry.get("powerbiMeasures")
        if not isinstance(pbm, dict):
            errors.append("telemetry.powerbiMeasures must be a JSON object")
        else:
            self.validate_non_negative_number("telemetry.powerbiMeasures.totalAmps", pbm.get("totalAmps"), errors)
        self.validate_non_negative_number("telemetry.watts", telemetry.get("watts"), errors)

    def validate_circuit_columns(self, transformed_telemetry: dict, errors: list[str], device_type: str | None) -> None:
        """Infer circuit count and validate required columns are present and non-null."""
        number_of_circuits = infer_number_of_circuits_from_dataframe(pd.DataFrame([transformed_telemetry]))
        columns_to_check = get_required_not_null_columns(number_of_circuits, device_type)
        null_columns = []
        for col in columns_to_check:
            if col not in transformed_telemetry or transformed_telemetry[col] is None:
                logger.warning(f"Missing or null required column for {number_of_circuits}-circuit device: {col}")
                null_columns.append(col)
        logger.info("Null columns: %s", null_columns)
        if null_columns:
            handle_sensor_fault(transformed_telemetry["id"], transformed_telemetry["device_id"], null_columns)

    def validate(self, device_id, telemetry, transformed_telemetry: dict | None = None) -> list[str]:
        """
        Validate device_id, callForCool/Heat, watts, and amps.
        Does NOT check circuit columns — call validate_circuit() separately after
        the sensor fault gate so missing ML sensors are logged as Sensor Faults
        rather than plain validation errors.
        Returns list of error strings (empty if valid).
        """
        errors: list[str] = []
        self.validate_device_id(device_id, errors)

        if telemetry is None:
            errors.append("telemetry is required")
            return errors
        if not isinstance(telemetry, dict):
            errors.append("telemetry must be a JSON object")
            return errors

        self.validate_calculated_values(telemetry, errors)
        self.validate_powerbi_measures(telemetry, errors)

        return errors
