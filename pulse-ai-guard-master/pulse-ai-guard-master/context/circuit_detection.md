# src/utils/circuit_detection.py

## File overview

Circuit detection helpers — infer how many refrigerant circuits a device has
from its telemetry, and classify why a training fetch came back empty.

## `infer_number_of_circuits_from_dataframe`

Return the highest active circuit count (1–4) based on non-null, non-zero
pressure column values in *df*. Checks circuit 4 first, then 3, then 2.

## `infer_number_of_circuits`

Probe the same telemetry window as the main fetch for circuit-2+ pressure
activity.

Uses the date/device/call-mode filters in *base_conditions* only (no NOT NULL
checks on training columns yet).

## `get_required_not_null_columns`

Build required NOT NULL columns dynamically based on the inferred circuit
count.

## `build_not_null_conditions`

Build SQL NOT NULL predicates for the given telemetry columns.

## `classify_empty_result`

Build a descriptive `logs.training_logs` `failure_reason` from a null-coverage
report.

No rows matching the window/mode at all means there was nothing to train on;
rows that matched but got filtered out by the NOT NULL checks means required
columns were null. Either way, the returned text embeds the fetched row count
so the reason is self-explanatory in the DB without cross-referencing the
logs. `failure_reason` on `logs.training_logs` is a plain TEXT column (see
`sql/alter.training_logs.drop_failure_reason_enum.sql`), so this string is
free-form rather than one of a fixed set of labels.

For the null case, the row count is stated once up front and each column then
gets only its null percentage (not the repeated `count/total` fraction) —
e.g. `"Null values for required column(s): fetched 21399 row(s); radb_1
100.0% null, rarh_1 100.0% null"` — since repeating the same total against
every column read as noisy/unpolished to an end user viewing this reason.

## `fetch_null_report`

Measure NULL coverage of each required column inside the SQL query itself.

Runs a single aggregate query over the rows matching *conditions* and returns
`(total_rows, [(column, null_count, null_pct), ...])`. The percentage tells
how much of the matched data was discarded by the NOT NULL filter per column.

## `log_null_report`

Log NULL coverage produced by `fetch_null_report`.
