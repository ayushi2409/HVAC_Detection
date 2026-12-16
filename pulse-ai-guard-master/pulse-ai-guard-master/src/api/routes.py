import logging
from dataclasses import dataclass

from flask import Blueprint, Response, jsonify, request
from flask import g as request_context
from flask.views import MethodView

from config.logging_config import attach_device_handler, bind_device_id
from config.model_constants import MODEL_LABEL
from src.api.telemetry_ingestion import ingest_telemetry_batch
from src.api.validators import PayloadValidator
from src.common_types import DeviceMode
from src.data_formatter import convert_telemetry_to_db_record
from src.models.registered_model_predictor import RegisteredModelPredictor
from src.train_model.model_trainer import ModelTrainer
from src.utils.db import (
    get_equipment_category,
    has_active_call_flags,
    insert_telemetry_record,
    is_device_allowed,
)
from src.utils.physics_mode_resolver import PhysicsModeResolver
from src.utils.task_diagnosis_reporter import TaskDiagnosisReporter
from src.utils.telemetry_mode import device_mode_from_flat_record

api_bp = Blueprint("api", __name__, url_prefix="/api")
logger = logging.getLogger(__name__)


class TelemetryReceiverAPI(MethodView):
    def post(self):
        if not request.is_json:
            logger.warning("Content-Type must be application/json")
            return jsonify({"error": "Content-Type must be application/json"}), 400

        payload = request.get_json(silent=True)
        devices = payload if isinstance(payload, list) else [payload] if payload else []
        if not devices:
            logger.warning("Invalid or empty JSON body")
            return jsonify({"error": "Invalid or empty JSON body"}), 400

        logger.info("Payload contains %d device record(s)", len(devices))
        try:
            inserted_telemetry_ids = ingest_telemetry_batch(devices)
        except Exception as e:
            logger.error("Failed to persist telemetry batch of %d device record(s): %s", len(devices), e, exc_info=True)
            return jsonify({"error": "Failed to persist telemetry"}), 500

        return (
            jsonify(
                {
                    "status": "success",
                    "message": "Telemetry received successfully",
                    "telemetry_ids": inserted_telemetry_ids,
                }
            ),
            202,
        )


class TelemetryPredictionTestAPI(MethodView):
    def post(self):
        if not request.is_json:
            return jsonify({"error": "Content-Type must be application/json"}), 400
        try:
            data = request.get_json(silent=True)
            data = data[0] if data else None
            if data is None:
                return jsonify({"error": "Invalid or empty JSON body"}), 400
            device_id = data.get("deviceId")
            request_context.device_id = device_id or "-"
            if device_id:
                attach_device_handler(device_id)
            with bind_device_id(device_id or "-"):
                telemetry = data.get("telemetry")
                transformed_telemetry = convert_telemetry_to_db_record(data)
                telemetry_id = insert_telemetry_record(transformed_telemetry)
                validator = PayloadValidator()
                errors = validator.validate(device_id, telemetry)
                device_type = get_equipment_category(device_id)
                if errors:
                    return jsonify({"message": "Validation failed", "details": errors}), 200
                if not is_device_allowed(device_id):
                    logger.warning("Device not in allowed_devices: device_id=%s", device_id)
                    return (
                        jsonify(
                            {
                                "message": "Device not allowed",
                                "device_id": device_id,
                            }
                        ),
                        200,
                    )
                transformed_telemetry["id"] = telemetry_id
                circuit_errors: list[str] = []
                validator.validate_circuit_columns(transformed_telemetry, circuit_errors, device_type)
                if circuit_errors:
                    return jsonify({"message": "Validation failed", "details": circuit_errors}), 200

                device_mode = device_mode_from_flat_record(transformed_telemetry)
                if device_mode == DeviceMode.IDLE and not has_active_call_flags(device_id):
                    device_mode = PhysicsModeResolver(device_id).resolve_mode(transformed_telemetry, telemetry_id)
                    if device_mode == DeviceMode.IDLE:
                        return (
                            jsonify({"status": "stabilizing", "message": "Physics mode not yet stable, waiting..."}),
                            200,
                        )
                logger.info("Device mode: %s, device_id=%s", device_mode, device_id)
                registered_model_predictor = RegisteredModelPredictor(MODEL_LABEL)
                registry_rows = registered_model_predictor.find_registry_rows(device_id.strip(), device_mode)
                if not registry_rows:
                    return (
                        jsonify(
                            {
                                "error": "No model registry found for device and operating mode",
                                "device_id": device_id,
                                "device_mode": device_mode,
                            }
                        ),
                        200,
                    )

                predictions = registered_model_predictor.run_prediction(
                    device_id.strip(), device_mode, registry_rows, transformed_telemetry
                )
                return (
                    jsonify(
                        {
                            "status": "received",
                            "message": "Data received successfully",
                            "received": data,
                            "device_mode": device_mode,
                            "model_registry": registry_rows,
                            "predictions": predictions,
                        }
                    ),
                    200,
                )
        except Exception as e:
            logger.error("Error in telemetry prediction test: %s", e)
            return jsonify({"error": "Telemetry prediction test failed", "details": str(e)}), 500


@dataclass(frozen=True)
class ValidatedTaskRequest:
    device_id: str
    timestamp_ms: int


class TaskDiagnosisAPI(MethodView):
    def post(self):
        validated = self.validate_request()
        if not isinstance(validated, ValidatedTaskRequest):
            return validated

        device_id = validated.device_id
        request_context.device_id = device_id
        attach_device_handler(device_id)
        with bind_device_id(device_id):
            try:
                outcome = TaskDiagnosisReporter().diagnose(device_id, validated.timestamp_ms)
            except Exception as e:
                logger.error("Task diagnosis failed: device_id=%s, error=%s", device_id, e, exc_info=True)
                return jsonify({"error": "Task diagnosis failed", "details": str(e)}), 500
        return jsonify(outcome.body), outcome.http_status

    def validate_request(self, /) -> ValidatedTaskRequest | tuple[Response, int]:
        if not request.is_json:
            return jsonify({"error": "Content-Type must be application/json"}), 400

        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            return jsonify({"error": "Invalid or empty JSON body"}), 400

        device_id = payload.get("device_id")
        timestamp = payload.get("timestamp")
        if not isinstance(device_id, str) or not device_id.strip():
            return (
                jsonify({"message": "Validation failed", "details": ["device_id is required and cannot be empty"]}),
                400,
            )
        if timestamp is None:
            return jsonify({"message": "Validation failed", "details": ["timestamp is required"]}), 400

        try:
            timestamp_ms = int(timestamp)
        except (TypeError, ValueError):
            return jsonify({"error": "timestamp must be an epoch-milliseconds integer"}), 400

        return ValidatedTaskRequest(device_id.strip(), timestamp_ms)


class ModelTrainerAPI(MethodView):
    def get(self):
        try:
            results = ModelTrainer().train_models()
        except Exception as e:
            return (
                jsonify(
                    {
                        "error": "training_failed",
                        "details": str(e),
                    }
                ),
                500,
            )
        return (
            jsonify(
                {
                    "status": "ok",
                    "message": "Models trained successfully",
                    "results": results,
                }
            ),
            200,
        )
