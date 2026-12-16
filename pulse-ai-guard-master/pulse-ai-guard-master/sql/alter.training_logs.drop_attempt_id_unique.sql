-- attempt_id now groups every logs.training_logs row inserted during one
-- training-loop run (see ModelTrainer.train_models), so it can no longer be
-- unique per row. The row's own `id` PK is the per-row handle instead.
DROP INDEX IF EXISTS logs.training_logs_attempt_id_idx;
