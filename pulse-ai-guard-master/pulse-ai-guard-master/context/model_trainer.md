# src/train_model/model_trainer.py

## File overview

Coordinates per-device model training across the configured labels,
fanning work out across a thread pool and writing per-attempt outcomes to
`logs.training_logs` via `src.utils.db`.

`_ROOT` (parent of `src/`) is inserted at the front of `sys.path` so `config`,
`scripts`, and `src` resolve correctly when this module is run directly as a
script rather than imported as part of the package.

`RETRAIN_INTERVAL_DAYS` — skip retraining a device/label/mode combination if a
`trained_model` row was already created within this many days.

## `BulkSlidingWindowSummary`

One window's outcome for a single device (train + sequential validation
days).

## `ModelTrainer`

Coordinate per-device model training across the configured labels.

### `__init__`

`device_ids`: if set, training uses only these devices (e.g. bulk analysis).
If `None`, device IDs come from the database via `get_all_device_ids()`.

### `partition_labels_by_recency`

Split each device's configured labels into ones that still need training.

A device/label already trained (for that label + mode) within
`RETRAIN_INTERVAL_DAYS` is not retrained, but it's still an "attempted" entry
for this loop: it's logged immediately as a success row under the shared
`attempt_id` instead of being silently dropped.

### `train_models`

Train all requested devices in parallel.

Each device runs as an independent subtask and produces both 15d and 365d
models under the same training flow used by the API fallback.

### `train_models_for_device`

Train the given model labels for one device.

Binds `device_id` once per worker thread so every nested log line — including
from `db_to_parquet`, `circuit_detection`, `mode_detector` — is tagged with
this device_id even though many devices are being trained in parallel.

### `train_model_for_device_label`

Fetch telemetry, prepare parquet, and train one scoped model.

Re-binds `device_id` so this method is also safe when called directly (e.g.
from `run_bulk_sliding_windows`) — nested `bind_device_id` scopes restore
correctly.

Calls `execute_train` (`src/models/model_manager.py`) rather than the general
`execute` dispatcher used for validate/test: `execute` has no return-type
annotation and is shared across train/validate/test, so its inferred return
type is a union that includes the `test` command's `list[...]` result.
`execute_train` is the extracted train-only path with a precise `str | None`
return type, so `rejection_reason` here is already correctly typed with no
cast needed.

Every terminal outcome is written to the `logs.training_logs` row opened by
`start_training_attempt`, via `finish_training_attempt`, with a
`failure_reason` built from whatever data was available at that step:

- Telemetry-fetch exception → `"unexpected_error"`.
- No usable telemetry rows → the descriptive reason returned by
  `circuit_detection.classify_empty_result` (row count, or per-column null
  percentages), forwarded as `fetch_failure_reason`.
- Model-fit exception → `"unexpected_error"`.
- Model rejected on accuracy grounds → the `rejection_reason` returned by
  `execute()` (e.g. `"sigma_greater_than_accepted_criteria"`).
- Success → status only, no failure reason.

### `validate_model_for_device_label`

Fetch telemetry for `[start_day, end_day]`, prepare the validate parquet, and
run the validate command.

Unlike training, validation runs are not written to `logs.training_logs` —
there's no `training_log_id`/`attempt_id` for a validation-only pass, so the
fetch failure reason is intentionally discarded (`_fetch_failure_reason`).

### `run_bulk_sliding_windows`

Sliding-window train/validate (same semantics as the former
`bulk_analysis.py` shell loop).

Uses an explicit device list and calendar ranges — not DB device discovery or
relative windows from "yesterday".

## `get_training_window`

Resolve the inclusive day window for labels like `15d` and `365d`.

Module-level (not a `ModelTrainer` method) since it needs no instance state —
per the repo's no-static-method-only-classes convention, a helper that
doesn't need `self` stays a plain function instead of living on the class.

## `resolve_max_workers`

Cap parallel training to avoid overwhelming CPU and DB.

Also module-level for the same reason as `get_training_window` — no instance
state needed.

## `__main__` entry point

Runs one full `ModelTrainer().train_models()` pass, logging to a timestamped,
mode-tagged log file (`{mode}_training_{timestamp}.log`).
