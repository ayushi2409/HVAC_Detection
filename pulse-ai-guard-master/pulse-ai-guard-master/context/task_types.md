# src/utils/task_types.py

## File overview

Plain dataclasses for the on-demand task-diagnosis feature
(`src/utils/task_diagnosis_reporter.py`, `src/utils/fault_merger.py`,
`src/utils/db/task_diagnosis_db.py`). No behavior here beyond
`TaskDiagnosisRow.to_payload()` — a JSON-safe dict for the Flask response.

## `TelemetryReading`

Bundles everything `TaskDiagnosisReporter.generate_llm_diagnosis` needs for
one telemetry row — `telemetry_id`, the config.xml-scoped raw row
(`scoped_row`), the Fahrenheit/derived-field version of it
(`formatted_row`, from `format_telemetry_rows`), the `config_file` that
scoped it, and `as_of` (the parsed request timestamp, reused for the trend
fetch) — so that method takes 2 positional params instead of ~6, per the
"group into a dataclass past ~4 params" rule.

## `MergedTaskFields`

The result of collapsing every *faulty* `LLMExplanation`
(`src/llm_model/types.py`) the LLM returned for one telemetry row into a
single set of fields, produced by `FaultMerger.merge_faulty_explanations`.
Field names/types mirror the `ai_fdd.tasks` table columns they get inserted
into (`sql/add.tasks_table.sql`), except `id`/`device_id`/`telemetry_id`/
`created_at`/`note`, which the repository/table supply separately.

## `TaskDiagnosisRow`

One row read back from `ai_fdd.tasks` after insert (`TaskDiagnosisRepository.
insert_task`). `to_payload()` converts `created_at` to an ISO string and
tuples to lists so the dict is directly `jsonify`-able.
