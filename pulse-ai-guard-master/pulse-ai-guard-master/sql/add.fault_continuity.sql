-- Fault continuity: track when an open fault was last reconfirmed by the LLM
-- so a fault that keeps tripping is a single row with a growing occurrence
-- count rather than duplicate rows or a silent skip.

ALTER TABLE ai_fdd.faults
    ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN IF NOT EXISTS last_seen_telemetry_id INTEGER,
    ADD COLUMN IF NOT EXISTS occurrence_count INTEGER NOT NULL DEFAULT 1;

UPDATE ai_fdd.faults
SET last_seen_at = created_at
WHERE last_seen_at IS NULL OR last_seen_at = CURRENT_TIMESTAMP;
