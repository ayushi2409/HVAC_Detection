"""URL registrations for ``api_bp`` (class-based views)."""

from src.api.routes import (
    ModelTrainerAPI,
    TaskDiagnosisAPI,
    TelemetryReceiverAPI,
    TelemetryPredictionTestAPI,
    api_bp,
)

api_bp.add_url_rule("/data", view_func=TelemetryReceiverAPI.as_view("device_inference"))
api_bp.add_url_rule("/test_api", view_func=TelemetryPredictionTestAPI.as_view("telemetry_test"))
api_bp.add_url_rule(
    "/model-trainer",
    view_func=ModelTrainerAPI.as_view("model_trainer"),
)
api_bp.add_url_rule("/get_task_description", view_func=TaskDiagnosisAPI.as_view("task_diagnosis"))
