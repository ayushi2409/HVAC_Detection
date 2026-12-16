# src/utils/db/model_registry.py

## File overview

DB operations for the trained model registry (`ai_fdd.trained_model`) and the
per-attempt training log (`logs.training_logs`).

## `get_model_registry_for_device_and_mode`

Fetch rows from `ai_fdd.trained_model` for `device_id`, `label`, and the
current `USER` as owner.

When `device_mode` is set (`cool`, `heat`, or `idle`), restricts to that
`mode`. When no rows match, callers may retry without `device_mode` for
legacy rows that defaulted to `idle` before per-mode registration.

## `get_training_date_range`

Parse labels like `15d` / `365d`: N is the day count from the suffix.
`end_date` = end of yesterday; `start_date` = start of (yesterday's date minus
N days).

## `insert_trained_model`

Insert one row into `ai_fdd.trained_model` with the on-disk joblib path;
return the new row id.

## `update_model_status`

Update the status of a trained model.

## `allocate_training_attempt_id`

Reserve one `attempt_id` shared by every `logs.training_logs` row inserted
during a single training loop.

Callers such as `ModelTrainer.train_models()` call this once per run and pass
the result to every `start_training_attempt()` / `log_skipped_training_attempt()`
call made during that run, so all rows produced by that run group under the
same `attempt_id` independent of each row's own `id` PK.

## `start_training_attempt`

Insert a new `logs.training_logs` row (status left unset) tagged with
`attempt_id`; return the row's own `id`, or `None` on failure.

Since `attempt_id` is now shared across every row in a training loop, the
row's own `id` — not `attempt_id` — is the handle `finish_training_attempt`
needs to update this specific row later.

## `finish_training_attempt`

Update a `logs.training_logs` row to its terminal status (`success`/`failed`),
matched by the row's own id.

`failure_reason` is a plain TEXT column — the `logs.failure_reason` enum was
dropped (see `sql/alter.training_logs.drop_failure_reason_enum.sql`) so
callers can write descriptive, data-carrying reasons (e.g. row counts,
null-column percentages from `circuit_detection.classify_empty_result`)
instead of being constrained to a fixed label set.

## `log_skipped_training_attempt`

Record a `logs.training_logs` row for a device/label that was skipped because
it was already trained recently.

No fetch/train ever ran for this device/label, so the row is inserted
directly with a terminal status of `success` under the run's shared
`attempt_id`, rather than left unlogged.

## `get_trained_model_id`

Return the latest `trained_model.id` matching device, training label, and
on-disk model path.
