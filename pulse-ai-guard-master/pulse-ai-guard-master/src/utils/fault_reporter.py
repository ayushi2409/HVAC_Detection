import dataclasses
import json
import logging
from pathlib import Path

import pandas as pd

from src.llm_model.glm_service import GlmService
from src.llm_model.types import LLMDiagnosisResult
from src.utils.circuit_detection import infer_number_of_circuits_from_dataframe
from src.utils.db import (
    get_device_profile,
    get_latest_fault_by_device_id,
    get_most_recent_fault,
    insert_fault,
    insert_llm_response_log,
    insert_model_prediction,
    record_repeated_fault_occurrence,
)
from src.utils.fault_formatter import get_active_fault_types, repeats_previous_fault_types
from src.utils.logger import Logger
from src.utils.outlier_detector import RegressionPredictionBatch, detect_outlier_records
from src.utils.telemetry_history import TelemetryHistory
from src.utils.types import DeviceProfile, RecentFault

logger = logging.getLogger(__name__)


class ModelFaultReporter:
    FAULT_COOLDOWN_HOURS = 24

    def __init__(self, log: Logger, target_name: str, config_file: str | Path, /) -> None:
        self.log = log
        self.target_name = target_name
        self.telemetry_history = TelemetryHistory(config_file)

    def apply_cooldown_filter(self, outlier_records: list[dict], /) -> list[dict]:
        if not outlier_records:
            self.log.log(
                f"\n--- {self.target_name}: No records to process "
                f"(outlier gate and/or {self.FAULT_COOLDOWN_HOURS}h DB cooldown) ---"
            )
            return []

        device_id = (outlier_records[0].get("device_id") or "").strip()
        latest_fault = get_latest_fault_by_device_id(device_id)
        if not latest_fault:
            return outlier_records

        last_activity_ts = pd.to_datetime(latest_fault.last_seen_at).tz_localize(None)
        cooldown = pd.Timedelta(hours=self.FAULT_COOLDOWN_HOURS)
        outlier_records.sort(key=lambda x: pd.to_datetime(x.get("timestamp", "1970-01-01")))
        for rec in outlier_records:
            ts = pd.to_datetime(rec.get("timestamp", "1970-01-01")).tz_localize(None)
            if (ts - last_activity_ts) < cooldown:
                self.log.log(
                    f"Skipping record {rec.get('id')} because it is within the "
                    f"{self.FAULT_COOLDOWN_HOURS}h cooldown period "
                    f"(last activity at {last_activity_ts})"
                )
                return []

        return outlier_records

    def insert_confirmed_faults(
        self,
        outlier_records: list[dict],
        prediction_batch: RegressionPredictionBatch,
        average_baseline: dict[str, float],
        /,
    ) -> None:
        for rec in outlier_records:
            past_telemetry_data: str = self.telemetry_history.get_past_thirty_minutes_data(rec)
            logger.info("Confirming faults for outlier records with LLM")
            llm_request = GlmService()
            device_profile: DeviceProfile = get_device_profile(rec["device_id"])
            device_df = pd.DataFrame([r for r in prediction_batch.data if r.get("device_id") == rec["device_id"]])
            number_of_circuits = infer_number_of_circuits_from_dataframe(device_df)
            device_profile = dataclasses.replace(device_profile, number_of_circuits=number_of_circuits)
            most_recent_fault: RecentFault | None = get_most_recent_fault(rec["device_id"])
            llm_diagnosis: LLMDiagnosisResult = llm_request.get_explanation(
                average_baseline, rec, device_profile, past_telemetry_data, most_recent_fault
            )
            logger.info("Got llm diagnosis for outlier record")
            insert_llm_response_log(
                telemetry_id=int(rec["id"]),
                device_id=rec["device_id"],
                llm_response=json.dumps(llm_diagnosis.to_payload()),
                metadata=llm_request.last_call_metadata,
                source="model",
            )

            faulty_faults = [fault for fault in llm_diagnosis.faults if fault.is_faulty]
            if not faulty_faults:
                logger.info("No faulty faults found, skipping")
                continue
            if most_recent_fault is not None and repeats_previous_fault_types(llm_diagnosis.faults, most_recent_fault):
                repeated_fault_types = ", ".join(sorted(get_active_fault_types(llm_diagnosis.faults)))
                rows_updated = record_repeated_fault_occurrence(rec["device_id"], int(rec["id"]))
                logger.info(
                    f"Record {rec.get('id')}: fault type(s) still active ({repeated_fault_types}); "
                    f"updated {rows_updated} open fault row(s) originally raised at "
                    f"{most_recent_fault.created_at} (occurrence_count incremented, last_seen_at refreshed)"
                )
                continue
            outlier_records_after_cooldown = self.apply_cooldown_filter(outlier_records)
            if not outlier_records_after_cooldown:
                logger.info("No faults found, skipping")
                continue
            logger.info("Faults found, inserting into DB")
            insert_fault(faulty_faults, rec["id"], rec["device_id"], source="model")

    def insert_realtime_faults_to_db(
        self, prediction_batch: RegressionPredictionBatch, average_baseline: dict[str, float], model_id: int, /
    ) -> None:
        logger.info("Prediction run is successful, identifying outliers")
        insert_model_prediction(
            telemetry_id=int(prediction_batch.data[0]["id"]),
            predicted_value=float(prediction_batch.y_predicted[0]),
            actual_value=float(prediction_batch.y_actual[0]),
            shap_explanation="",
            model_used=self.target_name,
            device_id=prediction_batch.data[0]["device_id"],
            model_id=int(model_id),
        )
        logger.info("Inserted model prediction into DB")
        outlier_records = detect_outlier_records(self.log, self.target_name, prediction_batch)
        logger.info("Detected outliers")
        outlier_records = self.apply_cooldown_filter(outlier_records)
        logger.info("Applied cooldown filter")
        if outlier_records:
            logger.info("Outlier records found, inserting confirmed faults")
            try:
                self.insert_confirmed_faults(outlier_records, prediction_batch, average_baseline)
            except Exception as e:
                logger.error(f"Error inserting confirmed faults: {e}")
        logger.info(f"\n--- Logging Complete for {self.target_name} ---")
