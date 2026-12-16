# src/api/telemetry_ingestion.py

## File overview

Persists an incoming telemetry batch and dispatches each row for
asynchronous validation + prediction. Deliberately plain functions, not a
class: `validate_and_predict_telemetry_row` is submitted to
`telemetry_task_dispatcher.submit_task` (`src/utils/background_tasks.py`),
which pickles it onto a `multiprocessing.Queue` crossing a fork-based OS
process boundary — it must stay a plain, importable top-level function
reference, not a bound method of some instance. None of these functions hold
real per-call state anyway, so this is also the correct application of the
no-stateless-classes rule, not a workaround.

## `TelemetryInsertItem`

The three pieces of one device's ingest: `device_id`, the raw request
`telemetry` payload, and the transformed `db_record` about to be persisted.

## `build_telemetry_insert_item`

Binds `device_id` to this thread's ContextVar so per-device log routing (see
`config.logging_config._DeviceFilter`) picks up the transform step.

## `insert_telemetry_batch_with_fallback`

`insert_telemetry_records_bulk` always returns real ids (or raises) — the
result is cast rather than retyping its signature, since only this fallback
path ever needs to represent a per-row failure as `None`.

## `validate_and_predict_telemetry_row`

`validator.validate` already rejected a missing/empty/non-string device_id
via `validate_device_id` — the `device_id is None` branch is unreachable
with an empty errors list, but narrows the type for the calls below.

## `ingest_telemetry_batch`

Builds and bulk-persists insert items, then dispatches each successfully
inserted row to `validate_and_predict_telemetry_row` on its device's
background worker queue.
