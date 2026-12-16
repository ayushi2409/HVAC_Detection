"""Re-export all db functions for backward compatibility."""

from src.utils.db.connection import serialize_value
from src.utils.db.model_registry import (
    get_model_registry_for_device_and_mode,
    get_training_date_range,
    insert_trained_model,
    get_trained_model_id,
    get_recently_trained_device_ids,
    allocate_training_attempt_id,
    start_training_attempt,
    finish_training_attempt,
    log_skipped_training_attempt,
)
from src.utils.db.metrics_db import (
    insert_model_metrics,
    get_model_metrics,
    insert_model_average_values,
    get_model_average_values,
    parse_average_values,
)
from src.utils.db.telemetry_db import (
    insert_telemetry_record,
    insert_telemetry_records_bulk,
    is_device_allowed,
    get_all_device_ids,
    get_device_coordinates,
    get_device_profile,
    get_physics_stable_since,
    update_physics_inferred_mode,
    has_active_call_flags,
    fetch_telemetry_in_window,
    get_equipment_category,
    get_equipment_category_by_device_id,
)
from src.utils.db.faults_db import (
    get_latest_fault_by_device_id,
    insert_fault,
    insert_model_prediction,
    get_most_recent_fault,
    record_repeated_fault_occurrence,
    resolve_fault,
    insert_llm_response_log,
)
from src.utils.db.rules_db import RulesRepository
from src.utils.db.task_diagnosis_db import TaskDiagnosisRepository
