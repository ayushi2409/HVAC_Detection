import logging
from dataclasses import dataclass

from config.logging_config import attach_device_handler, bind_device_id
from src.api.prediction_pipeline import PredictionPipeline
from src.api.validators import PayloadValidator
from src.data_formatter import convert_telemetry_to_db_record
from src.utils.background_tasks import telemetry_task_dispatcher
from src.utils.db import insert_telemetry_record, insert_telemetry_records_bulk
from src.utils.device_registry_cache import (
    get_equipment_category_cached,
    is_device_allowed_cached,
)

logger = logging.getLogger(__name__)


@dataclass
class TelemetryInsertItem:
    device_id: str | None
    raw_telemetry: dict | None
    db_record: dict


def build_telemetry_insert_item(device_data: dict, /) -> TelemetryInsertItem:
    device_id = device_data.get("deviceId")
    if device_id:
        attach_device_handler(device_id)
    with bind_device_id(device_id or "-"):
        db_record = convert_telemetry_to_db_record(device_data)
    return TelemetryInsertItem(device_id, device_data.get("telemetry"), db_record)


def insert_telemetry_batch_with_fallback(db_records: list[dict], /) -> list[int | None]:
    try:
        return list(insert_telemetry_records_bulk(db_records))
    except Exception as e:
        logger.error(
            "Bulk telemetry insert failed for %d record(s), falling back to inserting one at a time: %s",
            len(db_records),
            e,
        )

    inserted_ids: list[int | None] = []
    for db_record in db_records:
        try:
            inserted_ids.append(insert_telemetry_record(db_record))
        except Exception as row_error:
            logger.error(
                "Error inserting telemetry record for device_id=%s: %s",
                db_record.get("device_id"),
                row_error,
            )
            inserted_ids.append(None)
    return inserted_ids


def validate_and_predict_telemetry_row(
    device_id: str | None, raw_telemetry: dict | None, db_record: dict, telemetry_id: int, /
) -> None:
    validator = PayloadValidator()
    errors = validator.validate(device_id, raw_telemetry)
    if errors:
        logger.warning("Validation failed: %s", errors)
        return
    if device_id is None:
        return

    try:
        if not is_device_allowed_cached(device_id):
            logger.warning("Device not in allowed_devices: device_id=%s", device_id)
            return
    except Exception as e:
        logger.error("Database error checking allowed_devices for device_id=%s: %s", device_id, e)
        return

    device_type = get_equipment_category_cached(device_id)
    circuit_errors: list[str] = []
    validator.validate_circuit_columns(db_record, circuit_errors, device_type)
    if circuit_errors:
        logger.warning("Circuit validation failed: %s", circuit_errors)
        return

    logger.info("Successfully validated telemetry for device_id=%s", device_id)
    PredictionPipeline().run(device_id, db_record, telemetry_id)


def ingest_telemetry_batch(devices: list[dict], /) -> list[int]:
    batch_items = [build_telemetry_insert_item(device_data) for device_data in devices]
    inserted_ids = insert_telemetry_batch_with_fallback([item.db_record for item in batch_items])

    successfully_inserted_ids: list[int] = []
    for item, telemetry_id in zip(batch_items, inserted_ids):
        if telemetry_id is None:
            continue
        item.db_record["id"] = telemetry_id
        telemetry_task_dispatcher.submit_task(
            item.device_id,
            validate_and_predict_telemetry_row,
            item.device_id,
            item.raw_telemetry,
            item.db_record,
            telemetry_id,
        )
        successfully_inserted_ids.append(telemetry_id)
    return successfully_inserted_ids
