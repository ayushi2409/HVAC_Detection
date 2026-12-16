CREATE TYPE logs.training_status AS ENUM ('success', 'failed');

CREATE TYPE logs.failure_reason AS ENUM (
    'insufficient_training_data',
    'sigma_greater_than_accepted_criteria',
    'null_values_for_required_column',
    'telemetry_fetch_failed',
    'unexpected_error'
);

CREATE TABLE logs.training_logs (
    id SERIAL PRIMARY KEY,
    attempt_id SERIAL,
    device_id TEXT,
    label TEXT,
    mode TEXT,
    status logs.training_status,
    failure_reason logs.failure_reason,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX training_logs_attempt_id_idx ON logs.training_logs (attempt_id);
