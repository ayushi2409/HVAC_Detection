# src/api/routes.py

## File overview

Thin Flask endpoints only — each `MethodView` parses the request, calls into
one collaborator, and shapes the JSON response. Business logic lives
elsewhere:
- Physics-based mode inference: `PhysicsModeResolver` (`src/utils/physics_mode_resolver.py`)
- Model registry lookup + inference: `RegisteredModelPredictor` (`src/models/registered_model_predictor.py`)
- Mode/gate/model-vs-fallback orchestration: `PredictionPipeline` (`src/api/prediction_pipeline.py`)
- Telemetry batch persistence + background dispatch: `src/api/telemetry_ingestion.py`

## `TelemetryReceiverAPI`

POST /api/data — accept JSON envelope of one or more devices' telemetry
(production path). Persists via `ingest_telemetry_batch` and returns 202;
validation/prediction happen asynchronously on the background worker queue.

## `TelemetryPredictionTestAPI`

POST /api/test_api — same physics-resolution and registry/prediction
collaborators as the async path (`PhysicsModeResolver`,
`RegisteredModelPredictor`), but synchronous: persists one record directly,
validates inline, and returns predictions in the response instead of
dispatching to the background queue.

Two differences from the async path are deliberate, not bugs — do not
"fix" them without a separate explicit decision:
- Uses uncached `is_device_allowed`/`get_equipment_category`, not the
  `*_cached` variants `validate_and_predict_telemetry_row` uses.
- Has no minimum-call-duration gate (`PredictionPipeline.run` has one via
  `MINIMUM_CALL_MINUTES_BEFORE_PREDICTION`; this test endpoint never did).

## `ModelTrainerAPI`

Run training in-process (same interpreter as Flask: logs + pdb work).

## `TaskDiagnosisAPI`

POST /api/get_task_description — on-demand diagnosis for an *already-ingested* telemetry
row, given `{"device_id": ..., "timestamp": <epoch-ms UTC, matching the
`timestamp` convention in `convert_telemetry_to_db_record`>}`. Thin
validation only (device_id/timestamp presence); all lookup, LLM-call, merge
and persistence logic lives in `TaskDiagnosisReporter`
(`src/utils/task_diagnosis_reporter.py`). Response `http_status`/`body` come
straight from the reporter's `TaskDiagnosisOutcome` — the route does not
interpret the outcome.
