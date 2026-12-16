-- =============================================================================
-- Migration: ai_fdd.devices — add condenser voltage column
-- Run once in psql before executing copy_device_details.py
-- Uses IF NOT EXISTS — safe to re-run.
-- =============================================================================

-- from equipmentprofile.data (JSON) — data.equipmentInfo.Condenser.NominalVoltage
ALTER TABLE ai_fdd.devices ADD COLUMN IF NOT EXISTS condenser_voltage VARCHAR(20);
