import logging

from config.model_constants import MODEL_LABEL
from src.common_types import DeviceMode
from src.models.registered_model_predictor import RegisteredModelPredictor
from src.utils.db import get_device_profile, has_active_call_flags
from src.utils.physics_mode_resolver import PhysicsModeResolver
from src.utils.rule_engine import RuleEngine
from src.utils.rule_fault_reporter import RuleFaultReporter
from src.utils.telemetry_mode import device_mode_from_flat_record

logger = logging.getLogger(__name__)


class PredictionPipeline:
    MINIMUM_CALL_MINUTES_BEFORE_PREDICTION = 8

    def __init__(self, /) -> None:
        pass

    def run(self, device_id: str, transformed_telemetry: dict, telemetry_id: int, /) -> None:
        device_mode: DeviceMode = device_mode_from_flat_record(transformed_telemetry)
        if device_mode == DeviceMode.IDLE and not has_active_call_flags(device_id):
            device_mode = PhysicsModeResolver(device_id).resolve_mode(transformed_telemetry, telemetry_id)
            if device_mode == DeviceMode.IDLE:
                logger.info("Physics mode not yet stable, waiting: device_id=%s", device_id)
                return
        logger.info("Device mode: %s, device_id=%s", device_mode, device_id)
        if device_mode == DeviceMode.COOL or device_mode == DeviceMode.HEAT:
            call_time = (
                transformed_telemetry.get("time_in_cooling") or transformed_telemetry.get("time_in_heating") or 0
            )
            if call_time < self.MINIMUM_CALL_MINUTES_BEFORE_PREDICTION:
                logger.info(
                    "Call time below threshold, skipping prediction: device_id=%s call_time=%s threshold=%s",
                    device_id,
                    call_time,
                    self.MINIMUM_CALL_MINUTES_BEFORE_PREDICTION,
                )
                return

        registered_model_predictor = RegisteredModelPredictor(MODEL_LABEL)
        try:
            registry_rows = registered_model_predictor.find_registry_rows(device_id.strip(), device_mode)
        except Exception as e:
            logger.error("Database error looking up model registry for device_id=%s: %s", device_id, e)
            return

        if not registry_rows:
            logger.warning(
                "No model registry found for device and operating mode: device_id=%s, device_mode=%s",
                device_id,
                device_mode,
            )
            # self.run_rule_based_fallback_diagnosis(device_id.strip(), device_mode, transformed_telemetry, telemetry_id)
            return

        try:
            registered_model_predictor.run_prediction(
                device_id.strip(), device_mode, registry_rows, transformed_telemetry
            )
        except MemoryError as e:
            logger.error(
                "Model load out of memory: device_id=%s, model_registry_id=%s, error=%s",
                device_id,
                registry_rows[0].get("id"),
                e,
            )
            return
        except Exception as e:
            logger.error("Model load or predict failed for device_id=%s: %s", device_id, e)
            return
        logger.info("Successfully predicted telemetry for device_id=%s", device_id)

    def run_rule_based_fallback_diagnosis(
        self,
        device_id: str,
        device_mode: DeviceMode,
        transformed_telemetry: dict,
        telemetry_id: int,
        /,
    ) -> None:
        try:
            device_profile = get_device_profile(device_id)
        except Exception as e:
            logger.error("Could not load device profile for rule evaluation: device_id=%s, error=%s", device_id, e)
            return

        rule_engine = RuleEngine()
        matched_rules = rule_engine.find_matching_rules(device_mode, transformed_telemetry, device_profile)
        if not matched_rules:
            logger.info("No rules matched for device_id=%s, device_mode=%s", device_id, device_mode)
            return

        matched_rule_titles = [rule.title for rule in matched_rules]
        logger.info(
            "Rule(s) matched, requesting LLM diagnosis: device_id=%s, device_mode=%s, rules=%s",
            device_id,
            device_mode,
            matched_rule_titles,
        )
        rule_fault_reporter = RuleFaultReporter()
        try:
            rule_fault_reporter.diagnose_matched_row(
                device_id, device_mode, transformed_telemetry, telemetry_id, matched_rules
            )
        except Exception as e:
            logger.error("Rule-triggered diagnosis failed: device_id=%s, error=%s", device_id, e)
