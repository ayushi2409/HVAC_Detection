ALTER TABLE logs.training_logs
    ALTER COLUMN failure_reason TYPE TEXT USING failure_reason::TEXT;

DROP TYPE IF EXISTS logs.failure_reason;
