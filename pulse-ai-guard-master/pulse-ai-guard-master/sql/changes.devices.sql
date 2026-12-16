-- =============================================================================
-- Migration: ai_fdd.devices — add new device profile columns
-- Run once in psql before executing copy_device_details.py
-- All statements use IF NOT EXISTS — safe to re-run.
-- =============================================================================

-- from equipmentprofile (direct columns)
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS serial_number         TEXT;
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS in_service_date        DATE;
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS oa_sensor_optional     BOOLEAN;
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS volts_sensor_optional  BOOLEAN;

-- from systemprofile
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS system_type            TEXT;
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS compressor_type        TEXT;
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS refrigerant_circuits   INTEGER;
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS target_superheat       INTEGER;
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS heating_mode           BOOLEAN;
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS evaporator_count       INTEGER;
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS condenser_count        INTEGER;
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS seer_tier              TEXT;
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS oil_loop               BOOLEAN;

-- =============================================================================
-- Columns already present in ai_fdd.devices (no ALTER needed):
--   metering_device_type, target_subcooling, capacity_control,
--   number_of_circuit, refrigerant_name, p_coeff_h_a..i,
--   dehumidification_present (app-managed, never touched by sync script)
-- =============================================================================