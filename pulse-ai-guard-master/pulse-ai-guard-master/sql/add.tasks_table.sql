-- On-demand diagnosis tasks: one merged row per (device_id, telemetry_id)
-- LLM diagnosis, collapsing every faulty LLMExplanation the LLM returned for
-- that reading into a single record. Separate from ai_fdd.faults (the
-- automated model/rule pipeline's fault log) so on-demand lookups never
-- interact with its cooldown/occurrence-tracking columns.
CREATE TABLE IF NOT EXISTS ai_fdd.tasks (
    id SERIAL PRIMARY KEY,
    device_id TEXT NOT NULL,
    telemetry_id INTEGER,
    symptoms TEXT,
    recommendation_checks TEXT[],
    possible_cause TEXT[],
    technical_explanation TEXT,
    key_telemetry JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    category TEXT,
    fault_type TEXT,
    note TEXT
);

-- Tag logs.llm_response_log rows produced by the on-demand task-diagnosis
-- endpoint distinctly from the existing 'model' (RF outlier) and 'rule'
-- (rule engine match) sources.
ALTER TYPE ai_fdd.fault_trigger_source ADD VALUE IF NOT EXISTS 'task';
