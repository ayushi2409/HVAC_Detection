# src/utils/fault_merger.py

## File overview

One responsibility: collapse a list of `LLMExplanation` fault objects (the
v2 LLM schema, `src/llm_model/types.py`) — one LLM response can return more
than one fault for the same telemetry row — into a single `MergedTaskFields`
(`src/utils/task_types.py`) so the on-demand task-diagnosis flow
(`src/utils/task_diagnosis_reporter.py`) logs one `ai_fdd.tasks` row per
telemetry reading, not one per fault object.

## `FaultMerger`

Only faults with `is_faulty=True` participate in the merge; non-faulty
entries (e.g. "Normal Operation") are dropped before merging.
`merge_faulty_explanations` returns `None` when nothing was faulty, which
callers treat as "no task to create."

- `merge_symptom_summaries` — joins each fault's `symptom_summary` with
  `symptom_separator` (default `"; "`).
- `merge_technical_explanations` — joins each fault's (deduplicated)
  `technical_explanation` with `explanation_separator` (default `"\n\n"`,
  wider than `symptom_separator` since these are paragraph-length).
- `merge_recommended_checks` / `merge_possible_causes` — flatten every
  fault's tuple field into one deduplicated, order-preserving tuple.
- `merge_key_telemetry` — `dict.update`-merges every fault's `key_telemetry`
  dict into one; later faults win on a key collision. Returns `None` when
  every faulty fault had an empty/missing `key_telemetry`.
- `merge_fault_categories` / `merge_fault_types` — dedupe and join distinct
  values with `label_separator` (default `", "`), since a single task row
  can carry more than one category/fault_type label when the LLM returned
  faults of different kinds for the same row.
- `collect_unique_values` — shared strip/dedupe/order-preserving helper
  behind all of the above; drops `None`/empty-string values.
