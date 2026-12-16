# src/utils/fault_reporter.py

## File overview

Realtime-prediction fault reporting: takes a regression model's per-target
prediction output (`RegressionPredictionBatch`, from
`src/utils/outlier_detector.py`), flags 3-sigma/15%-relative-error outliers,
confirms them with the LLM (`GlmService`), and writes confirmed faults to
`ai_fdd.faults`. Mirrors `src/utils/rule_fault_reporter.py`'s
`RuleFaultReporter`, which does the same is_faulty / repeated-fault / insert
sequence for rule-triggered (rather than model-outlier-triggered) diagnoses —
`source="model"` vs `source="rule"` on the inserted rows is what distinguishes
the two paths downstream.

## `ModelFaultReporter`

One instance per report run: `log`, `target_name`, and a `TelemetryHistory`
built once from `config_file` are held as instance state and reused across
every outlier record the run processes.

- `apply_cooldown_filter` — enforces one LLM-confirmed diagnosis per device
  per `FAULT_COOLDOWN_HOURS` (24h). Looks up the device's most recent
  `ai_fdd.faults` row; if the earliest pending outlier record is within the
  cooldown window of it, returns `[]` (skip the whole batch), else returns
  the records unchanged. Called twice per run by design: once before the LLM
  call (`insert_realtime_faults_to_db`, to avoid spending an LLM call at all
  during cooldown) and again per-record right before insert
  (`insert_confirmed_faults`), so a fault inserted earlier in the same batch
  correctly puts the rest of that batch into cooldown too.
- `insert_confirmed_faults` — for each outlier record: builds the device
  profile (with `number_of_circuits` inferred from that device's rows in the
  batch), calls the LLM, logs the raw response via `insert_llm_response_log`,
  then only proceeds to insert a fault row if at least one returned
  `LLMExplanation` has `is_faulty=True`. **Only the `is_faulty` faults are
  passed to `insert_fault`** — a response can legitimately contain a mix of
  faulty and non-faulty (e.g. `fault_type="Normal Operation"`) entries when
  the LLM reports per-component, and inserting the non-faulty ones would
  write rows with `category`/`fault_type` effectively meaningless for a
  "fault." If the faulty type(s) match the device's currently-open fault
  group, `record_repeated_fault_occurrence` bumps that group instead of
  inserting a new row.
- `insert_realtime_faults_to_db` — entry point. Logs the model prediction
  (`insert_model_prediction`), runs `detect_outlier_records`
  (`src/utils/outlier_detector.py`), applies the cooldown gate, and if
  anything survives, calls `insert_confirmed_faults` (swallowing/logging any
  exception so one target's fault-insertion failure doesn't break the
  caller's per-target loop in `RandomForestRegressorModel`).
