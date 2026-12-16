from __future__ import annotations

import dataclasses
import json
import logging

import pandas as pd

from config.paths import Paths
from src.common_types import DeviceMode
from src.llm_model.glm_service import GlmService
from src.llm_model.gpt_service import GptService
from src.llm_model.types import LLMDiagnosisResult
from src.utils.circuit_detection import infer_number_of_circuits_from_dataframe
from src.utils.db import (
    get_device_profile,
    get_latest_fault_by_device_id,
    get_most_recent_fault,
    insert_fault,
    insert_llm_response_log,
    record_repeated_fault_occurrence,
)
from src.utils.fault_formatter import get_active_fault_types, repeats_previous_fault_types
from src.utils.rule_types import RuleDefinition
from src.utils.telemetry_history import TelemetryHistory
from src.utils.types import DeviceProfile, RecentFault

logger = logging.getLogger(__name__)


class RuleFaultReporter:
    FAULT_COOLDOWN_HOURS = 24

    def __init__(self) -> None:
        self._llm_service = GptService()

    def diagnose_matched_row(
        self,
        device_id: str,
        device_mode: DeviceMode,
        telemetry_row: dict,
        telemetry_id: int,
        matched_rules: list[RuleDefinition],
    ) -> None:
        as_of_timestamp = telemetry_row.get("ts_time")
        if self.is_within_fault_cooldown(device_id, as_of_timestamp):
            logger.info("Rule-triggered diagnosis skipped, device in fault cooldown: device_id=%s", device_id)
            return

        device_profile = self.build_device_profile_for_row(device_id, telemetry_row)
        trend_csv = self.fetch_recent_trend_csv(device_id, device_mode, as_of_timestamp)
        most_recent_fault = get_most_recent_fault(device_id)
        enriched_row = self.build_telemetry_row_with_matched_rules(telemetry_row, matched_rules)
        matched_rule_ids = [rule.id for rule in matched_rules]

        llm_diagnosis = self._llm_service.get_explanation(
            {}, enriched_row, device_profile, trend_csv, most_recent_fault
        )

        insert_llm_response_log(
            telemetry_id=telemetry_id,
            device_id=device_id,
            llm_response=json.dumps(llm_diagnosis.to_payload()),
            metadata=self._llm_service.last_call_metadata,
            source="rule",
            matched_rule_ids=matched_rule_ids,
        )

        self.persist_llm_diagnosis_if_faulty(
            llm_diagnosis, most_recent_fault, telemetry_id, device_id, matched_rule_ids
        )

    def is_within_fault_cooldown(self, device_id: str, as_of_timestamp) -> bool:
        latest_fault = get_latest_fault_by_device_id(device_id)
        if not latest_fault:
            return False
        last_activity_ts = pd.to_datetime(latest_fault.last_seen_at).tz_localize(None)
        row_ts = pd.to_datetime(as_of_timestamp).tz_localize(None)
        return (row_ts - last_activity_ts) < pd.Timedelta(hours=self.FAULT_COOLDOWN_HOURS)

    @staticmethod
    def fetch_recent_trend_csv(device_id: str, device_mode: DeviceMode, as_of_timestamp) -> str:
        paths = Paths.initialize(device_id=device_id, device_mode=str(device_mode), model_label="unscoped")
        telemetry_history = TelemetryHistory(paths.CONFIG_FILE)
        return telemetry_history.get_past_thirty_minutes_data({"device_id": device_id, "timestamp": as_of_timestamp})

    @staticmethod
    def build_device_profile_for_row(device_id: str, telemetry_row: dict) -> DeviceProfile:
        device_profile = get_device_profile(device_id)
        number_of_circuits = infer_number_of_circuits_from_dataframe(pd.DataFrame([telemetry_row]))
        return dataclasses.replace(device_profile, number_of_circuits=number_of_circuits)

    @staticmethod
    def build_telemetry_row_with_matched_rules(telemetry_row: dict, matched_rules: list[RuleDefinition]) -> dict:
        enriched_row = dict(telemetry_row)
        enriched_row["matched_rule_titles"] = [rule.title for rule in matched_rules]
        enriched_row["matched_rule_recommendations"] = [rule.recommendation for rule in matched_rules]
        return enriched_row

    @staticmethod
    def persist_llm_diagnosis_if_faulty(
        llm_diagnosis: LLMDiagnosisResult,
        most_recent_fault: RecentFault | None,
        telemetry_id: int,
        device_id: str,
        matched_rule_ids: list[int],
    ) -> None:
        """Applies the same is_faulty / repeated-fault / insert rules as the
        tail of src.utils.fault_reporter.ModelFaultReporter.insert_confirmed_faults."""
        faulty_faults = [fault for fault in llm_diagnosis.faults if fault.is_faulty]
        if not faulty_faults:
            logger.info("Rule-triggered diagnosis came back not faulty, skipping: device_id=%s", device_id)
            return

        if most_recent_fault is not None and repeats_previous_fault_types(llm_diagnosis.faults, most_recent_fault):
            repeated_fault_types = ", ".join(sorted(get_active_fault_types(llm_diagnosis.faults)))
            rows_updated = record_repeated_fault_occurrence(device_id, telemetry_id)
            logger.info(
                "Rule-triggered diagnosis: fault type(s) still active (%s); updated %d open fault row(s): device_id=%s",
                repeated_fault_types,
                rows_updated,
                device_id,
            )
            return

        insert_fault(faulty_faults, telemetry_id, device_id, source="rule", matched_rule_ids=matched_rule_ids)
        logger.info("Rule-triggered diagnosis: inserted new fault(s): device_id=%s", device_id)
