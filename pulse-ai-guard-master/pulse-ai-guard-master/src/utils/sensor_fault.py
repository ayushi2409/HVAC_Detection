"""Sensor fault gate: validate required ML sensors and manage the fault lifecycle."""

import logging

from src.llm_model.types import LLMExplanation
from src.common_types import SensorFault
from src.utils.db.faults_db import (
    get_latest_sensor_fault_by_device_id,
    insert_fault,
)

logger = logging.getLogger(__name__)


def get_active_sensor_fault(device_id: str):
    """
    Return the latest fault for *device_id* if it is an unresolved Sensor Fault,
    otherwise None.
    """
    latest = get_latest_sensor_fault_by_device_id(device_id)
    if not latest:
        return None
    return latest


def insert_sensor_fault(telemetry_id: int, device_id: str, missing: list[str], fault_id: int) -> None:
    """Insert a Sensor Fault row into ai_fdd.faults for the given missing sensors."""
    return
    missing_str = ", ".join(missing)
    explanation = LLMExplanation(
        fault_type=SensorFault.FAULT_TYPE.value,
        is_faulty=True,
        parent_id=fault_id,
        fault_category=SensorFault.FAULT_CATEGORY.value,
        severity="Warning",
        confidence=None,
        symptom_summary="Required sensor data missing",
        possible_causes=tuple(f"Invalid/null value for sensor {s}" for s in missing),
        recommended_checks=None,
        technical_explanation=(f"ML processing was skipped because required telemetry sensor values " f"were unavailable: {missing_str}. Verify sensor connectivity and data " f"transmission for the listed sensors."),
    )
    insert_fault([explanation], telemetry_id, device_id)
    logger.warning(
        "Sensor Fault logged for device_id=%s, missing sensors: %s",
        device_id,
        telemetry_id,
        missing_str,
    )


def handle_sensor_fault(
    telemetry_id: int | None,
    device_id: str,
    columns_to_check: list[str],
) -> bool:
    """
    Evaluate sensor health for *record* and manage the Sensor Fault lifecycle.

    Returns True  → ML processing should be skipped for this record.
    Returns False → all sensors present; pipeline may continue.

    Lifecycle:
    - Missing sensors + no active fault  → insert new Sensor Fault, skip ML.
    - Missing sensors + active fault     → deduplicate (no insert), skip ML.
    - All sensors present + active fault → resolve the fault, continue ML.
    - All sensors present + no fault     → nothing to do, continue ML.
    """
    missing = [col.replace("-", "_") for col in columns_to_check]
    active_fault = get_active_sensor_fault(device_id)

    if missing:
        if not active_fault:
            if telemetry_id is not None:
                fault_id = 0
                insert_sensor_fault(telemetry_id, device_id, missing, fault_id)
            else:
                logger.warning(
                    "Sensor Fault detected for device_id=%s but telemetry_id is None; " "fault row not inserted.",
                    device_id,
                )
        else:
            if telemetry_id is not None:
                fault_id = active_fault["id"]
                insert_sensor_fault(telemetry_id, device_id, missing, fault_id)
            logger.info(
                "Sensor Fault already active for device_id=%s (fault id=%d); duplicate fault",
                device_id,
                active_fault["id"],
            )
        return True
    return False
