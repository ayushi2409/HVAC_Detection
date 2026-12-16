-- ============================================================================
-- FDD Rule Engine: schema
--
-- Creates the `rules` schema used by the Fault Detection & Diagnostics (FDD)
-- rule engine: a de-duplicated condition catalog, rule metadata, and a
-- junction table expressing rule logic in disjunctive normal form (DNF)
--   - same set_number  = AND
--   - different set_number = OR
--
-- Run this file BEFORE sql/insert.rules.sql, which seeds the actual rules
-- and depends on the tables defined here.
--
-- Fixes applied vs. the original draft of this file:
--   - "CREATE ENUM IF NOT EXISTS ..." is not a valid Postgres command, and
--     CREATE TYPE has no IF NOT EXISTS clause. Replaced with the standard
--     "DO $$ ... EXCEPTION WHEN duplicate_object" idiom.
--   - `system_types` was declared without the `rules.` schema prefix even
--     though rule_definitions references `rules.system_types` — now
--     schema-qualified so the table definition actually resolves.
--   - Added a missing semicolon after the system_state enum.
--
-- sql/insert.rules.sql seeds data with plain INSERT ... SELECT ... WHERE NOT
-- EXISTS / ON CONFLICT DO NOTHING statements (no PL/pgSQL), so no helper
-- function is defined here.
-- ============================================================================

-- Create a dedicated schema for the FDD engine
CREATE SCHEMA IF NOT EXISTS rules;

DO $$ BEGIN
    CREATE TYPE rules.fault_severity AS ENUM ('critical', 'moderate', 'general');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE rules.system_types AS ENUM ('package', 'RTU', 'MAU', 'chiller', 'boiler', 'heat_pump', 'air_conditioner', 'heater', 'ipack', 'CRAC', 'other');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE rules.system_state AS ENUM ('cool', 'heat', 'idle');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE rules.operators AS ENUM ('is_less_than', 'is_greater_than', 'is_equal_to');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE rules.value_types AS ENUM ('custom', 'telemetry_value', 'equipment_info_value', 'calculated_value');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- ==========================================
-- 1. Master Conditions Catalog
-- Holds reusable atomic conditions (e.g., Temp > 90)
-- ==========================================
CREATE TABLE IF NOT EXISTS rules.conditions (
    id SERIAL PRIMARY KEY,
    variable_name TEXT NOT NULL,           -- e.g., 'slcsat_temp_1', 'time_in_cooling' -- ai_fdd.telemetry_data column name
    operator rules.operators NOT NULL,     -- 'is_less_than', 'is_greater_than', or 'is_equal_to'
    value_type rules.value_types NOT NULL,              -- e.g., 'Custom Value', 'Telemetry Value'
    comparison_value TEXT NOT NULL,        -- e.g., '30', 'oadb_1 + 45'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 2. Final Rule Definitions
-- Holds the rule metadata, severities, and targeting
-- ==========================================
CREATE TABLE IF NOT EXISTS rules.rule_definitions (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,                   -- e.g., 'High Head Pressure'
    severity rules.fault_severity NOT NULL, -- e.g., 'critical', 'moderate'
    system_type rules.system_types,        -- e.g., 'DX System' (Leave NULL for all types)
    device_id TEXT,                        -- e.g., 'P53068' (Leave NULL for fleet-wide rules)
    recommendation TEXT,
    description TEXT,
    type rules.system_state,               -- e.g., 'cool', 'heat', 'idle'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index to quickly look up rules for a specific device or equipment type
CREATE INDEX IF NOT EXISTS idx_rule_defs_targeting
ON rules.rule_definitions (system_type, device_id);

-- ==========================================
-- 3. Junction Table (The Logic Engine)
-- Groups conditions using set_number:
--   - Same set_number = AND
--   - Different set_number = OR
-- ==========================================
CREATE TABLE IF NOT EXISTS rules.sub_rule_conditions (
    id SERIAL PRIMARY KEY,
    rule_id INT NOT NULL REFERENCES rules.rule_definitions(id) ON DELETE CASCADE,
    set_number INT NOT NULL DEFAULT 1,
    condition_id INT NOT NULL REFERENCES rules.conditions(id) ON DELETE CASCADE,

    -- Prevents accidentally adding the exact same condition to the same set twice
    UNIQUE (rule_id, set_number, condition_id)
);

-- Index to speed up rule logic evaluation
CREATE INDEX IF NOT EXISTS idx_sub_rule_lookup
ON rules.sub_rule_conditions (rule_id, set_number);
