-- ====================================================================
-- PHASE 1: Prepare Columns and Migrate Time Data
-- ====================================================================
BEGIN;

-- Add the tracking column to the faults table
ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS ts_time timestamp with time zone default now();

-- Sync historical timestamps from telemetry_data over to faults
UPDATE ai_fdd.faults f SET ts_time = t.ts_time FROM ai_fdd.telemetry_data t WHERE f.telemetry_id = t.id;

-- Enforce the NOT NULL constraint now that data is populated
ALTER TABLE ai_fdd.faults ALTER COLUMN ts_time SET NOT NULL;

-- Restructure primary key to include the time dimension (TimescaleDB Requirement)
ALTER TABLE ai_fdd.telemetry_data DROP CONSTRAINT IF EXISTS telemetry_data_pkey;
ALTER TABLE ai_fdd.telemetry_data ADD PRIMARY KEY (id, ts_time);

COMMIT;

-- ====================================================================
-- PHASE 2: Hypertable Conversion (Must run OUTSIDE a transaction block)
-- ====================================================================
CREATE EXTENSION IF NOT EXISTS timescaledb;

-- Safely convert the table before any foreign keys lock it down
SELECT create_hypertable('ai_fdd.telemetry_data', 'ts_time', migrate_data => true);

-- ====================================================================
-- PHASE 3: Snapping Relationships and Indexes Into Place
-- ====================================================================
BEGIN;

-- Map the Foreign Key link safely now that the hypertable is active
ALTER TABLE ai_fdd.faults ADD CONSTRAINT faults_telemetry_composite_fkey 
    FOREIGN KEY (telemetry_id, ts_time) REFERENCES ai_fdd.telemetry_data(id, ts_time);

COMMIT;

-- Build high-speed performance indexes for time-series queries
CREATE INDEX IF NOT EXISTS telemetry_data__time_idx ON ai_fdd.telemetry_data (ts_time DESC);
CREATE INDEX IF NOT EXISTS idx_telemetry_data_lookup ON ai_fdd.telemetry_data (device_id, ts_time DESC);