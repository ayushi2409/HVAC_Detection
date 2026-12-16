# src/utils/task_diagnosis_reporter.py

## File overview

Orchestrator behind `POST /api/get_task_description` (`TaskDiagnosisAPI`,
`src/api/routes.py`): given a `device_id` + timestamp for a telemetry row
that was already ingested, either return the fault(s) already generated for
it, or call the LLM and log one merged `ai_fdd.tasks` row. Deliberately
separate from the automated pipelines (`src/utils/test_reporter.py`,
`src/utils/rule_fault_reporter.py`) — no 24h fault cooldown, no
repeated-fault-type dedup/occurrence tracking, and it never writes to
`ai_fdd.faults`; those are automated-pipeline concerns that don't apply to
an operator asking about one specific reading on demand.

## `TaskDiagnosisOutcome`

`status` + `http_status` + `body`, returned as-is by the route
(`return jsonify(outcome.body), outcome.http_status`) — keeps
`TaskDiagnosisAPI.post` a thin adapter per `context/routes.md`.

## `TaskDiagnosisReporter.diagnose`

1. Converts `timestamp_ms` to a tz-aware UTC `datetime` (`as_of`), then does a
   cheap lookup for `telemetry_id` + call flags
   (`TaskDiagnosisRepository.find_telemetry_lookup`, passed `as_of` directly —
   see `context/task_diagnosis_db.md` for why that's safer than formatting it
   into a string first). No match -> `404 telemetry_not_found`.
2. Looks up existing `ai_fdd.faults` rows for that `(telemetry_id,
   device_id)` (`TaskDiagnosisRepository.find_fault_rows`). Any found -> `200
   existing_fault`, LLM is never called - `find_scoped_telemetry_row` below
   never runs either, so an already-diagnosed reading costs one query.
3. Resolves `device_mode` from the lookup's call flags (not from the
   config.xml-scoped row - see `context/task_diagnosis_db.md` for why), then
   `Paths.initialize(..., device_mode=str(device_mode), model_label="unscoped")`
   to get the (possibly device+mode-specific) `config.xml`, and fetches the
   row scoped to exactly that file's columns
   (`TaskDiagnosisRepository.find_scoped_telemetry_row`) - the telemetry data
   that actually reaches the LLM is never a raw `SELECT *`.
4. Runs that row through `format_telemetry_rows` (`src/data_formatter.py`) —
   same Fahrenheit/derived-field shape the LLM prompt legend assumes (see
   `src/llm_model/prompt.py`). If that drops the row (missing
   `llcsat_temp_1`, see `format_telemetry_rows`) -> `422
   telemetry_incomplete` rather than crashing on an empty list.
5. Bundles telemetry_id/scoped_row/formatted_row/config_file/as_of into one
   `TelemetryReading` (`src/utils/task_types.py` - keeps
   `generate_llm_diagnosis` under the ~4-positional-param guideline), calls
   the LLM (`generate_llm_diagnosis`) and merges faulty results
   (`FaultMerger.merge_faulty_explanations`, `src/utils/fault_merger.py`).
   Nothing faulty -> `200 no_fault_detected` (LLM response still included in
   the body for transparency, nothing persisted beyond the
   `logs.llm_response_log` row every LLM call gets). Otherwise inserts into
   `ai_fdd.tasks` -> `201 generated`.

## `TaskDiagnosisReporter.generate_llm_diagnosis`

Same collaborators as `RuleFaultReporter.diagnose_matched_row`
(`src/utils/rule_fault_reporter.py`): `get_device_profile` +
`infer_number_of_circuits_from_dataframe` (now run on the config.xml-scoped
`reading.scoped_row`, not a raw row - `config/config.xml`'s default variable
list already includes the `llpc_2..4`/`spc_2..4` circuit-pressure columns it
needs), `TelemetryHistory` for the past-30-minute trend CSV, `get_most_recent_
fault` for LLM continuity, and `GlmService.get_explanation` (the same service
`src/utils/test_reporter.py` uses) with an empty `{}` for the
15-day-averages argument — there is no trained-model/model_id context on
this on-demand path, mirroring how `RuleFaultReporter` passes `{}` for the
same reason. Every call is logged via `insert_llm_response_log` with
`source="task"` (`ai_fdd.fault_trigger_source` enum extended in
`sql/add.tasks_table.sql`) so on-demand calls are distinguishable from
`'model'`/`'rule'` ones in `logs.llm_response_log`.

## `TaskDiagnosisReporter.fetch_recent_trend_csv`

Takes the already-resolved `config_file`/`as_of` straight from
`TelemetryReading` (both were already computed once in `diagnose`, to fetch
`reading.scoped_row` — no second `Paths.initialize` call here, unlike
`RuleFaultReporter.fetch_recent_trend_csv`, which resolves its own `Paths`
since it has no earlier reason to). Delegates to
`TelemetryHistory.get_past_thirty_minutes_data`.
