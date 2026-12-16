from __future__ import annotations

import dataclasses
import json
import logging
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

from config.paths import Paths
from src.data_formatter import format_telemetry_rows
from src.llm_model.glm_service import GlmService
from src.llm_model.types import LLMDiagnosisResult
from src.utils.circuit_detection import infer_number_of_circuits_from_dataframe
from src.utils.db import get_device_profile, get_most_recent_fault, insert_llm_response_log
from src.utils.db.task_diagnosis_db import TaskDiagnosisRepository
from src.utils.fault_merger import FaultMerger
from src.utils.task_types import TelemetryReading
from src.utils.telemetry_history import TelemetryHistory
from src.utils.telemetry_mode import device_mode_from_flat_record

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class TaskDiagnosisOutcome:
    status: str
    http_status: int
    body: dict[str, object]


class TaskDiagnosisReporter:
    def __init__(
        self,
        task_repository: TaskDiagnosisRepository | None = None,
        fault_merger: FaultMerger | None = None,
        llm_service: GlmService | None = None,
        /,
    ) -> None:
        self._task_repository = task_repository or TaskDiagnosisRepository()
        self._fault_merger = fault_merger or FaultMerger()
        self._llm_service = llm_service or GlmService()

    def diagnose(self, device_id: str, timestamp_ms: int, /) -> TaskDiagnosisOutcome:
        # Passed as a tz-aware datetime, not a formatted string: psycopg2 sends it with an
        # explicit UTC offset, so the match against ts_time (timestamptz) is exact regardless
        # of the connection's session timezone setting.
        as_of = datetime.fromtimestamp(timestamp_ms / 1000.0, tz=timezone.utc)

        telemetry_lookup = self._task_repository.find_telemetry_lookup(device_id, as_of)
        if telemetry_lookup is None:
            return TaskDiagnosisOutcome(
                "telemetry_not_found",
                404,
                {
                    "status": "telemetry_not_found",
                    "error": "No telemetry record found for device_id/timestamp",
                    "device_id": device_id,
                },
            )

        telemetry_id = int(telemetry_lookup["id"])
        existing_fault_rows = self._task_repository.find_fault_rows(telemetry_id, device_id)
        if existing_fault_rows:
            logger.info("Existing fault(s) found, skipping LLM: device_id=%s, telemetry_id=%s", device_id, telemetry_id)
            return TaskDiagnosisOutcome(
                "existing_fault",
                200,
                {
                    "status": "existing_fault",
                    "device_id": device_id,
                    "telemetry_id": telemetry_id,
                    "faults": existing_fault_rows,
                },
            )

        device_mode = device_mode_from_flat_record(telemetry_lookup)
        config_file = Paths.initialize(
            device_id=device_id, device_mode=str(device_mode), model_label="unscoped"
        ).CONFIG_FILE

        scoped_row = self._task_repository.find_scoped_telemetry_row(telemetry_id, config_file)
        if scoped_row is None:
            return TaskDiagnosisOutcome(
                "telemetry_not_found",
                404,
                {
                    "status": "telemetry_not_found",
                    "error": "No telemetry record found for device_id/timestamp",
                    "device_id": device_id,
                },
            )

        formatted_rows = format_telemetry_rows(pd.DataFrame([scoped_row]))
        if not formatted_rows:
            return TaskDiagnosisOutcome(
                "telemetry_incomplete",
                422,
                {
                    "status": "telemetry_incomplete",
                    "error": "Telemetry record is missing sensor data required to build a diagnosis",
                    "device_id": device_id,
                    "telemetry_id": telemetry_id,
                },
            )

        reading = TelemetryReading(telemetry_id, scoped_row, formatted_rows[0], config_file, as_of)
        llm_diagnosis = self.generate_llm_diagnosis(device_id, reading)
        merged_fields = self._fault_merger.merge_faulty_explanations(llm_diagnosis.faults)
        if merged_fields is None:
            logger.info("LLM found no fault: device_id=%s, telemetry_id=%s", device_id, telemetry_id)
            return TaskDiagnosisOutcome(
                "no_fault_detected",
                200,
                {
                    "status": "no_fault_detected",
                    "device_id": device_id,
                    "telemetry_id": telemetry_id,
                    "llm_response": llm_diagnosis.to_payload(),
                },
            )

        task_row = self._task_repository.insert_task(device_id, telemetry_id, merged_fields)
        logger.info("Task diagnosis generated: device_id=%s, telemetry_id=%s", device_id, telemetry_id)
        return TaskDiagnosisOutcome(
            "generated",
            201,
            {
                "status": "generated",
                "device_id": device_id,
                "telemetry_id": telemetry_id,
                "task": task_row.to_payload(),
            },
        )

    def generate_llm_diagnosis(self, device_id: str, reading: TelemetryReading, /) -> LLMDiagnosisResult:
        device_profile = get_device_profile(device_id)
        number_of_circuits = infer_number_of_circuits_from_dataframe(pd.DataFrame([reading.scoped_row]))
        device_profile = dataclasses.replace(device_profile, number_of_circuits=number_of_circuits)
        trend_csv = self.fetch_recent_trend_csv(device_id, reading.config_file, reading.as_of)
        most_recent_fault = get_most_recent_fault(device_id)

        llm_diagnosis = self._llm_service.get_explanation(
            {}, reading.formatted_row, device_profile, trend_csv, most_recent_fault
        )
        insert_llm_response_log(
            reading.telemetry_id,
            device_id,
            json.dumps(llm_diagnosis.to_payload()),
            self._llm_service.last_call_metadata,
            "task",
        )
        return llm_diagnosis

    def fetch_recent_trend_csv(self, device_id: str, config_file: str | Path, as_of: datetime, /) -> str:
        telemetry_history = TelemetryHistory(config_file)
        return telemetry_history.get_past_thirty_minutes_data({"device_id": device_id, "timestamp": as_of})
