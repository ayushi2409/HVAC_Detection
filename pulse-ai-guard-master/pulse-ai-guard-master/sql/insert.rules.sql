-- ============================================================================
-- FDD Rule Engine: seed data
--
-- Seeds rules.rule_definitions / rules.conditions / rules.sub_rule_conditions
-- with all 31 rules migrated from Pulse-Ironclad-Insight-Rules.xlsx
-- ("Universal Insights" + "Economizer Insights" sheets).
--
-- REQUIRES sql/add.rules.sql to have been run first (schema, tables, and the
-- rules.operators enum this file's operator values must match).
--
-- Plain INSERT ... SELECT statements only -- no PL/pgSQL, no helper function.
-- Idempotency (safe to re-run without creating duplicates) comes from:
--   - rules.conditions:       INSERT ... SELECT ... WHERE NOT EXISTS
--   - rules.rule_definitions: INSERT ... SELECT ... WHERE NOT EXISTS (by title)
--   - rules.sub_rule_conditions: INSERT ... SELECT ... ON CONFLICT DO NOTHING
--     (backed by its existing UNIQUE (rule_id, set_number, condition_id))
-- Each rule's conditions are looked up by natural key (variable_name,
-- operator, value_type, comparison_value) via a subquery against the
-- conditions catalog built in section 1, and combined with UNION ALL into a
-- single multi-row INSERT per rule.
--
-- NOTES / DECISIONS (carried over / updated from the previous version):
--
--   1. Operator values now match rules.operators ('is_less_than',
--      'is_greater_than', 'is_equal_to') -- this enum has no "or equal to"
--      variant, so both "Is Greater Than Or Equal To" -> 'is_greater_than'
--      and "Is Less Than Or Equal To" -> 'is_less_than' collapse onto their
--      non-inclusive counterpart, per your instruction. "Is Greater Than" /
--      "Is Less Than" map unchanged, and "Equal To" -> 'is_equal_to'.
--      CAVEAT: this loses the boundary case -- e.g. "Time In Cool >= 15"
--      (true at exactly 15) becomes "Time In Cool > 15" (false at exactly
--      15, true at 16+). Checked: collapsing >= / <= onto > / < does not
--      merge any two previously-distinct conditions into one (no rule had
--      both a >= and a plain > at the same threshold for the same
--      variable), so this is a pure operator substitution, not a data loss
--      beyond that one-unit boundary shift.
--
--   2. variable_name holds the actual DB column name the rule engine reads
--      it from. Most are ai_fdd.telemetry_data columns (via the project's
--      COLUMN_MAP, resolved against sql/config_table.sql and
--      src/data_formatter.py). Three are Equipment Info Values that live on
--      ai_fdd.devices instead (not telemetry, so not in COLUMN_MAP) and are
--      resolved from the device profile by src.utils.rule_engine.RuleEngine:
--      tonnage, system_type, and condenser_voltage (added once
--      ai_fdd.devices.condenser_voltage existed - previously an unresolved
--      "Condenser Nominal Voltage" placeholder). Volts still defaults to
--      volts_1 (no generic column exists across all 3 legs) -- open caveat.
--
--   3. rule_definitions.type: 'cool' if the rule has a Time In Cool
--      condition, 'heat' if Time In Heat, else 'idle' -- unchanged.
-- ============================================================================

-- ==========================================
-- 1. Conditions catalog
-- One row per distinct (variable_name, operator, value_type, comparison_value)
-- tuple used by any rule below. WHERE NOT EXISTS keeps this idempotent and
-- de-duplicated without needing a helper function.
-- ==========================================
INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'time_in_cooling', 'is_greater_than', 'custom', '15'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'time_in_cooling' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '15'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'slcsat_temp_1', 'is_less_than', 'custom', '30'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'slcsat_temp_1' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '30'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'slcsuper_heat_1', 'is_less_than', 'custom', '5'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'slcsuper_heat_1' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '5'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'slcsat_temp_1', 'is_less_than', 'custom', '55'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'slcsat_temp_1' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '55'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'time_in_cooling', 'is_greater_than', 'custom', '10'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'time_in_cooling' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '10'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'oadb_1', 'is_greater_than', 'custom', '65'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'oadb_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '65'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'llcsat_temp_1', 'is_greater_than', 'telemetry_value', 'oadb_1 + 45'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'llcsat_temp_1' AND operator = 'is_greater_than'
      AND value_type = 'telemetry_value' AND comparison_value = 'oadb_1 + 45'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'llcsat_temp_1', 'is_greater_than', 'custom', '145'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'llcsat_temp_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '145'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'slcsat_temp_1', 'is_greater_than', 'custom', '60'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'slcsat_temp_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '60'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'call_for_cool', 'is_equal_to', 'custom', '0'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'call_for_cool' AND operator = 'is_equal_to'
      AND value_type = 'custom' AND comparison_value = '0'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'call_for_heat', 'is_equal_to', 'custom', '0'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'call_for_heat' AND operator = 'is_equal_to'
      AND value_type = 'custom' AND comparison_value = '0'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'slcsat_temp_1', 'is_less_than', 'custom', '50'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'slcsat_temp_1' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '50'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'slcsuper_heat_1', 'is_greater_than', 'custom', '25'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'slcsuper_heat_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '25'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'llcsub_cooling_1', 'is_less_than', 'custom', '3'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'llcsub_cooling_1' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '3'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'llcsub_cooling_1', 'is_greater_than', 'custom', '20'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'llcsub_cooling_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '20'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'oadb_1', 'is_greater_than', 'custom', '75'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'oadb_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '75'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'llcsat_temp_1', 'is_greater_than', 'telemetry_value', 'oadb_1 + 35'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'llcsat_temp_1' AND operator = 'is_greater_than'
      AND value_type = 'telemetry_value' AND comparison_value = 'oadb_1 + 35'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'delta_t', 'is_greater_than', 'custom', '25'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'delta_t' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '25'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'time_in_cooling', 'is_greater_than', 'custom', '20'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'time_in_cooling' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '20'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'delta_t', 'is_less_than', 'custom', '12'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'delta_t' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '12'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'total_est_airflow', 'is_less_than', 'equipment_info_value', 'tonnage * 300'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'total_est_airflow' AND operator = 'is_less_than'
      AND value_type = 'equipment_info_value' AND comparison_value = 'tonnage * 300'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'time_in_cooling', 'is_greater_than', 'custom', '5'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'time_in_cooling' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '5'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'total_est_airflow', 'is_less_than', 'equipment_info_value', 'tonnage * 120'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'total_est_airflow' AND operator = 'is_less_than'
      AND value_type = 'equipment_info_value' AND comparison_value = 'tonnage * 120'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'condenser_voltage', 'is_equal_to', 'custom', '208V'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'condenser_voltage' AND operator = 'is_equal_to'
      AND value_type = 'custom' AND comparison_value = '208V'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'total_amps', 'is_greater_than', 'equipment_info_value', 'tonnage * 2.0'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'total_amps' AND operator = 'is_greater_than'
      AND value_type = 'equipment_info_value' AND comparison_value = 'tonnage * 2.0'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'condenser_voltage', 'is_equal_to', 'custom', '208/230V'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'condenser_voltage' AND operator = 'is_equal_to'
      AND value_type = 'custom' AND comparison_value = '208/230V'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'total_amps', 'is_greater_than', 'equipment_info_value', 'tonnage * 1.9'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'total_amps' AND operator = 'is_greater_than'
      AND value_type = 'equipment_info_value' AND comparison_value = 'tonnage * 1.9'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'condenser_voltage', 'is_equal_to', 'custom', '460V'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'condenser_voltage' AND operator = 'is_equal_to'
      AND value_type = 'custom' AND comparison_value = '460V'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'total_amps', 'is_greater_than', 'equipment_info_value', 'tonnage * 0.9'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'total_amps' AND operator = 'is_greater_than'
      AND value_type = 'equipment_info_value' AND comparison_value = 'tonnage * 0.9'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'condenser_voltage', 'is_equal_to', 'custom', '575V'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'condenser_voltage' AND operator = 'is_equal_to'
      AND value_type = 'custom' AND comparison_value = '575V'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'total_amps', 'is_greater_than', 'equipment_info_value', 'tonnage * 0.7'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'total_amps' AND operator = 'is_greater_than'
      AND value_type = 'equipment_info_value' AND comparison_value = 'tonnage * 0.7'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'volts_1', 'is_less_than', 'custom', '108'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'volts_1' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '108'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'volts_1', 'is_less_than', 'custom', '239'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'volts_1' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '239'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'volts_1', 'is_less_than', 'custom', '299'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'volts_1' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '299'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'volts_1', 'is_greater_than', 'custom', '132'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'volts_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '132'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'volts_1', 'is_greater_than', 'custom', '146'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'volts_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '146'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'volts_1', 'is_greater_than', 'custom', '292'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'volts_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '292'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'volts_1', 'is_greater_than', 'custom', '365'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'volts_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '365'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'pf', 'is_less_than', 'custom', '0.7'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'pf' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '0.7'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'call_for_cool', 'is_equal_to', 'custom', '1'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'call_for_cool' AND operator = 'is_equal_to'
      AND value_type = 'custom' AND comparison_value = '1'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'call_for_heat', 'is_equal_to', 'custom', '1'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'call_for_heat' AND operator = 'is_equal_to'
      AND value_type = 'custom' AND comparison_value = '1'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'is_occupied', 'is_equal_to', 'custom', '1'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'is_occupied' AND operator = 'is_equal_to'
      AND value_type = 'custom' AND comparison_value = '1'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'radb_1', 'is_greater_than', 'custom', '78'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'radb_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '78'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'time_in_heating', 'is_greater_than', 'custom', '5'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'time_in_heating' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '5'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'sadb_1', 'is_greater_than', 'custom', '160'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'sadb_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '160'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'time_in_heating', 'is_greater_than', 'custom', '10'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'time_in_heating' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '10'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'sadb_1', 'is_less_than', 'telemetry_value', 'radb_1 + 15'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'sadb_1' AND operator = 'is_less_than'
      AND value_type = 'telemetry_value' AND comparison_value = 'radb_1 + 15'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'system_type', 'is_equal_to', 'custom', 'heat_pump'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'system_type' AND operator = 'is_equal_to'
      AND value_type = 'custom' AND comparison_value = 'heat_pump'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'sadb_1', 'is_less_than', 'telemetry_value', 'radb_1'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'sadb_1' AND operator = 'is_less_than'
      AND value_type = 'telemetry_value' AND comparison_value = 'radb_1'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'kwatts', 'is_greater_than', 'equipment_info_value', 'tonnage * 1.8'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'kwatts' AND operator = 'is_greater_than'
      AND value_type = 'equipment_info_value' AND comparison_value = 'tonnage * 1.8'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'btuh_total', 'is_less_than', 'equipment_info_value', 'tonnage * 8'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'btuh_total' AND operator = 'is_less_than'
      AND value_type = 'equipment_info_value' AND comparison_value = 'tonnage * 8'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'oadb_1', 'is_greater_than', 'custom', '70'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'oadb_1' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '70'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'delta_h', 'is_less_than', 'custom', '4'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'delta_h' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '4'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'oapercent', 'is_less_than', 'custom', '30'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'oapercent' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '30'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'time_in_heating', 'is_greater_than', 'custom', '15'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'time_in_heating' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '15'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'oapercent', 'is_greater_than', 'custom', '40'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'oapercent' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '40'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'oadb_1', 'is_less_than', 'custom', '45'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'oadb_1' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '45'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'oapercent', 'is_greater_than', 'custom', '50'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'oapercent' AND operator = 'is_greater_than'
      AND value_type = 'custom' AND comparison_value = '50'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'oadb_1', 'is_less_than', 'custom', '60'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'oadb_1' AND operator = 'is_less_than'
      AND value_type = 'custom' AND comparison_value = '60'
);

INSERT INTO rules.conditions (variable_name, operator, value_type, comparison_value)
SELECT 'madb_1', 'is_greater_than', 'telemetry_value', 'radb_1 - 3'
WHERE NOT EXISTS (
    SELECT 1 FROM rules.conditions
    WHERE variable_name = 'madb_1' AND operator = 'is_greater_than'
      AND value_type = 'telemetry_value' AND comparison_value = 'radb_1 - 3'
);

-- ==========================================
-- 2. Rule definitions + logic (rule_definitions, sub_rule_conditions)
-- ==========================================

-- ---------------------------------------------------------
-- A. Compressor & Refrigerant Protection
-- ---------------------------------------------------------
-- U-A1 | Evaporator Freeze Risk | severity=critical | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 5 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Evaporator Freeze Risk', 'critical', NULL, NULL,
    $rec$Airflow first - filter, coil face, blower, belt. Then charge.$rec$,
    $desc$The indoor coil is getting cold enough to freeze into a block of ice. Once that happens air stops flowing, the unit stops cooling, and when the ice melts liquid refrigerant runs back into the compressor and can wreck it. This is the most valuable alert in the whole set.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Evaporator Freeze Risk');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Evaporator Freeze Risk'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '15'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Evaporator Freeze Risk'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '30'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-A2 | Liquid Floodback | severity=critical | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 10 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Liquid Floodback', 'critical', NULL, NULL,
    $rec$Metering device, charge, evaporator airflow. Confirm the coil is not iced.$rec$,
    $desc$Liquid refrigerant is making it back to the compressor instead of gas. A compressor is built to pump gas, not liquid - the liquid washes the oil off the bearings and it slowly grinds itself apart. Nothing looks or sounds wrong until it fails outright.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Liquid Floodback');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Liquid Floodback'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '15'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Liquid Floodback'
      AND cond.variable_name = 'slcsuper_heat_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '5'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Liquid Floodback'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '55'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-A3 | High Head Pressure | severity=critical | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 5 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'High Head Pressure', 'critical', NULL, NULL,
    $rec$Condenser fan first, then coil cleanliness and airflow obstruction. Check for hot air recirculating back into the unit.$rec$,
    $desc$The outdoor half of the system cannot get rid of its heat, so pressure is climbing toward the safety cutout. Usually a dead condenser fan, a coil packed with dirt or cottonwood, or hot air blowing back into the unit. This one is judged against the outdoor temperature rather than a fixed number, because a healthy unit on a 115 F day in Phoenix legitimately runs hotter than a failing unit on a 70 F day in Seattle.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'High Head Pressure');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Head Pressure'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Head Pressure'
      AND cond.variable_name = 'oadb_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '65'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Head Pressure'
      AND cond.variable_name = 'llcsat_temp_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'telemetry_value' AND cond.comparison_value = 'oadb_1 + 45'
UNION ALL
SELECT rd.id, 2, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Head Pressure'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 2, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Head Pressure'
      AND cond.variable_name = 'llcsat_temp_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '145'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-A4 | No Mechanical Cooling on Call | severity=critical | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 5 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'No Mechanical Cooling on Call', 'critical', NULL, NULL,
    $rec$Contactor, run capacitor, windings, tripped overload, or total loss of charge.$rec$,
    $desc$The thermostat has been asking for cooling for ten minutes and the refrigerant never got cold - nothing is actually pumping. This is the no-cool call you find before the tenant makes it.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'No Mechanical Cooling on Call');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'No Mechanical Cooling on Call'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'No Mechanical Cooling on Call'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '60'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-A5 | Compressor Running With No Call | severity=critical | type=idle
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 10 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Compressor Running With No Call', 'critical', NULL, NULL,
    $rec$Pull the disconnect and inspect the contactor for welded contacts.$rec$,
    $desc$The compressor is running even though nothing asked it to. Almost always the contactor has welded its contacts shut, so the unit cannot shut itself off. It will keep running until the coil freezes or something breaks.$desc$,
    'idle'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Compressor Running With No Call');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Compressor Running With No Call'
      AND cond.variable_name = 'call_for_cool' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '0'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Compressor Running With No Call'
      AND cond.variable_name = 'call_for_heat' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '0'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Compressor Running With No Call'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '50'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-A6 | Low Refrigerant Charge / Leak | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Low Refrigerant Charge / Leak', 'moderate', NULL, NULL,
    $rec$Leak search evaporator, line set, service valves. Check the filter dryer for restriction.$rec$,
    $desc$The system is low on refrigerant, which nearly always means a leak. Two separate measurements agree here, which is what makes it trustworthy. Caught now it is a leak repair and a recharge; ignored it becomes a burned-out compressor.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Low Refrigerant Charge / Leak');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Refrigerant Charge / Leak'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '15'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Refrigerant Charge / Leak'
      AND cond.variable_name = 'slcsuper_heat_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '25'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Refrigerant Charge / Leak'
      AND cond.variable_name = 'llcsub_cooling_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '3'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-A7 | Overcharge / Excess Subcool | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Overcharge / Excess Subcool', 'moderate', NULL, NULL,
    $rec$Verify against nameplate target subcool before removing charge. Rule out a fouled condenser first.$rec$,
    $desc$There is too much refrigerant in the system, often left over from someone topping it off on an earlier visit. It wastes energy, pushes pressures up, and can send liquid back to the compressor.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Overcharge / Excess Subcool');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Overcharge / Excess Subcool'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '15'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Overcharge / Excess Subcool'
      AND cond.variable_name = 'llcsub_cooling_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '20'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-A8 | Dirty Condenser / High Split | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Dirty Condenser / High Split', 'moderate', NULL, NULL,
    $rec$Clean the coil and re-verify the split. If unchanged, check fan operation and recirculation.$rec$,
    $desc$The outdoor coil is dirty enough that the unit is working noticeably harder than it should. A coil cleaning fixes it and pays for itself in energy - but left alone it slowly cooks the compressor.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Dirty Condenser / High Split');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Dirty Condenser / High Split'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '15'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Dirty Condenser / High Split'
      AND cond.variable_name = 'oadb_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '75'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Dirty Condenser / High Split'
      AND cond.variable_name = 'llcsat_temp_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'telemetry_value' AND cond.comparison_value = 'oadb_1 + 35'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- ---------------------------------------------------------
-- B. Airflow & Capacity
-- ---------------------------------------------------------
-- U-B1 | Low Airflow (High Delta T) | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Low Airflow (High Delta T)', 'moderate', NULL, NULL,
    $rec$Filter, coil face, blower wheel, belt tension. On VFD units check the speed command.$rec$,
    $desc$Air is moving too slowly across the indoor coil, so it comes out far colder than it should. Usually a dirty filter, a plugged coil, or a blower problem. This is what turns into a frozen coil if nobody catches it.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Low Airflow (High Delta T)');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Airflow (High Delta T)'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '15'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Airflow (High Delta T)'
      AND cond.variable_name = 'delta_t' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '25'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-B2 | Loss of Cooling Capacity | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Loss of Cooling Capacity', 'moderate', NULL, NULL,
    $rec$Charge, metering device, compressor valve condition.$rec$,
    $desc$The compressor is definitely running and drawing full power, but the air coming out is barely cooler than the air going in. You are paying for cooling you are not getting.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Loss of Cooling Capacity');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Loss of Cooling Capacity'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '20'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Loss of Cooling Capacity'
      AND cond.variable_name = 'delta_t' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '12'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Loss of Cooling Capacity'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '55'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-B3 | Low Airflow Per Ton | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 10 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Low Airflow Per Ton', 'moderate', NULL, NULL,
    $rec$Filter, coil face, blower wheel, belt.$rec$,
    $desc$The unit is moving less air than its size requires. Same causes as low airflow, but measured directly rather than inferred - every unit should move roughly the same amount of air per ton, whether it is 3 tons or 50.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Low Airflow Per Ton');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Airflow Per Ton'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Airflow Per Ton'
      AND cond.variable_name = 'total_est_airflow' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'equipment_info_value' AND cond.comparison_value = 'tonnage * 300'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-B4 | Blower Not Moving Air | severity=critical | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 5 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Blower Not Moving Air', 'critical', NULL, NULL,
    $rec$Belt, motor, capacitor, seized wheel, closed dampers.$rec$,
    $desc$The fan should be moving air and is barely moving any. A broken belt, a failed motor, or a seized wheel. With no airflow the coil will freeze quickly, so this one is urgent.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Blower Not Moving Air');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Blower Not Moving Air'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '5'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Blower Not Moving Air'
      AND cond.variable_name = 'total_est_airflow' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'equipment_info_value' AND cond.comparison_value = 'tonnage * 120'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- ---------------------------------------------------------
-- C. Electrical
-- ---------------------------------------------------------
-- U-C1 | High Current Per Ton | severity=critical | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 10 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'High Current Per Ton', 'critical', NULL, NULL,
    $rec$Binding and high head pressure first, then windings and run capacitor. Compare to nameplate RLA/MCA.$rec$,
    $desc$The unit is pulling far more electricity than a unit its size should. Something is dragging - a compressor struggling to turn, worn bearings, or pressures that are too high. Catch it before it trips a breaker or burns a winding.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'High Current Per Ton');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '208V'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'total_amps' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'equipment_info_value' AND cond.comparison_value = 'tonnage * 2.0'
UNION ALL
SELECT rd.id, 2, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '208/230V'
UNION ALL
SELECT rd.id, 2, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 2, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'total_amps' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'equipment_info_value' AND cond.comparison_value = 'tonnage * 1.9'
UNION ALL
SELECT rd.id, 3, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '460V'
UNION ALL
SELECT rd.id, 3, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 3, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'total_amps' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'equipment_info_value' AND cond.comparison_value = 'tonnage * 0.9'
UNION ALL
SELECT rd.id, 4, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '575V'
UNION ALL
SELECT rd.id, 4, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 4, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Current Per Ton'
      AND cond.variable_name = 'total_amps' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'equipment_info_value' AND cond.comparison_value = 'tonnage * 0.7'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-C2 | Low Supply Voltage | severity=critical | type=idle
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 5 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Low Supply Voltage', 'critical', NULL, NULL,
    $rec$Disconnect, lugs, contactor for loose or burned connections before calling the utility.$rec$,
    $desc$The power arriving at the unit is too low. Low voltage makes motors pull more current and run hot, which is one of the most common ways motors die early. Often a loose or burned connection at the unit rather than a utility problem.$desc$,
    'idle'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Low Supply Voltage');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Supply Voltage'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '208V'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Supply Voltage'
      AND cond.variable_name = 'volts_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '108'
UNION ALL
SELECT rd.id, 2, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Supply Voltage'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '208/230V'
UNION ALL
SELECT rd.id, 2, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Supply Voltage'
      AND cond.variable_name = 'volts_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '108'
UNION ALL
SELECT rd.id, 3, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Supply Voltage'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '460V'
UNION ALL
SELECT rd.id, 3, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Supply Voltage'
      AND cond.variable_name = 'volts_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '239'
UNION ALL
SELECT rd.id, 4, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Supply Voltage'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '575V'
UNION ALL
SELECT rd.id, 4, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Supply Voltage'
      AND cond.variable_name = 'volts_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '299'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-C3 | High Supply Voltage | severity=critical | type=idle
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 5 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'High Supply Voltage', 'critical', NULL, NULL,
    $rec$Verify with a meter at the unit. If confirmed this is a utility or distribution issue.$rec$,
    $desc$The power arriving at the unit is too high, which slowly cooks control boards, contactor coils, and motor insulation. This is usually a building or utility issue rather than the equipment.$desc$,
    'idle'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'High Supply Voltage');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Supply Voltage'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '208V'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Supply Voltage'
      AND cond.variable_name = 'volts_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '132'
UNION ALL
SELECT rd.id, 2, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Supply Voltage'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '208/230V'
UNION ALL
SELECT rd.id, 2, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Supply Voltage'
      AND cond.variable_name = 'volts_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '146'
UNION ALL
SELECT rd.id, 3, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Supply Voltage'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '460V'
UNION ALL
SELECT rd.id, 3, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Supply Voltage'
      AND cond.variable_name = 'volts_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '292'
UNION ALL
SELECT rd.id, 4, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Supply Voltage'
      AND cond.variable_name = 'condenser_voltage' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '575V'
UNION ALL
SELECT rd.id, 4, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'High Supply Voltage'
      AND cond.variable_name = 'volts_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '365'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-C4 | Power Factor Collapse | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 10 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Power Factor Collapse', 'moderate', NULL, NULL,
    $rec$Run capacitor first - cheapest and most common cause. Then windings and binding.$rec$,
    $desc$An electrical health reading has dropped while the compressor is running. Usually a run capacitor starting to fail, which is a cheap part - but it can also mean the motor windings are breaking down. It shows up weeks to months before the actual failure.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Power Factor Collapse');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Power Factor Collapse'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Power Factor Collapse'
      AND cond.variable_name = 'pf' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '0.7'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Power Factor Collapse'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '55'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- ---------------------------------------------------------
-- D. Control Faults
-- ---------------------------------------------------------
-- U-D1 | Simultaneous Heat and Cool Call | severity=critical | type=idle
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 2 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Simultaneous Heat and Cool Call', 'critical', NULL, NULL,
    $rec$Thermostat configuration and control wiring.$rec$,
    $desc$The unit is being told to heat and cool at the same time. There is no situation where that is correct. It burns a lot of energy fighting itself and stresses the equipment. Nearly always a thermostat or wiring mistake, and cheap to fix.$desc$,
    'idle'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Simultaneous Heat and Cool Call');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Simultaneous Heat and Cool Call'
      AND cond.variable_name = 'call_for_cool' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '1'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Simultaneous Heat and Cool Call'
      AND cond.variable_name = 'call_for_heat' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '1'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-D2 | No Response During Occupied Hours | severity=moderate | type=idle
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 30 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'No Response During Occupied Hours', 'moderate', NULL, NULL,
    $rec$Check the schedule, setpoints, and thermostat before suspecting the equipment.$rec$,
    $desc$The building is occupied and drifting warm, but nothing is being asked to run. The equipment may well be fine - this usually points at a schedule, a setpoint, or a thermostat rather than a mechanical fault.$desc$,
    'idle'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'No Response During Occupied Hours');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'No Response During Occupied Hours'
      AND cond.variable_name = 'is_occupied' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '1'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'No Response During Occupied Hours'
      AND cond.variable_name = 'call_for_cool' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '0'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'No Response During Occupied Hours'
      AND cond.variable_name = 'call_for_heat' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = '0'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'No Response During Occupied Hours'
      AND cond.variable_name = 'radb_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '78'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- ---------------------------------------------------------
-- E. Heating
-- ---------------------------------------------------------
-- U-E1 | Supply Air Overtemp in Heating | severity=critical | type=heat
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 3 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Supply Air Overtemp in Heating', 'critical', NULL, NULL,
    $rec$Filter, blower operation and speed, closed dampers. Inspect the heat exchanger for cracking before returning to service.$rec$,
    $desc$The air coming out during heating is dangerously hot, which means not enough air is moving across the heat exchanger. This is how heat exchangers crack, so it is a safety issue as much as an equipment one.$desc$,
    'heat'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Supply Air Overtemp in Heating');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Supply Air Overtemp in Heating'
      AND cond.variable_name = 'time_in_heating' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '5'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Supply Air Overtemp in Heating'
      AND cond.variable_name = 'sadb_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '160'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-E2 | Loss of Heating Capacity | severity=moderate | type=heat
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 10 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Loss of Heating Capacity', 'moderate', NULL, NULL,
    $rec$Ignition and flame on all stages, gas pressure, stage sequencing.$rec$,
    $desc$Heat is running but the air is barely getting warmer. A burner that is not lighting, a failed heating stage, or a heat pump that is not producing.$desc$,
    'heat'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Loss of Heating Capacity');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Loss of Heating Capacity'
      AND cond.variable_name = 'time_in_heating' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Loss of Heating Capacity'
      AND cond.variable_name = 'sadb_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'telemetry_value' AND cond.comparison_value = 'radb_1 + 15'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-E3 | Heat Pump Reversing Valve Fault | severity=moderate | type=heat
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 10 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Heat Pump Reversing Valve Fault', 'moderate', 'heat_pump', NULL,
    $rec$Reversing valve solenoid and control signal, then the valve for internal bypass.$rec$,
    $desc$A heat pump was asked for heat and is blowing cold air instead. The valve that switches the system between heating and cooling is stuck or leaking internally. The unit is drawing full power and delivering the opposite of what was asked for.$desc$,
    'heat'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Heat Pump Reversing Valve Fault');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Heat Pump Reversing Valve Fault'
      AND cond.variable_name = 'system_type' AND cond.operator = 'is_equal_to'
      AND cond.value_type = 'custom' AND cond.comparison_value = 'heat_pump'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Heat Pump Reversing Valve Fault'
      AND cond.variable_name = 'time_in_heating' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Heat Pump Reversing Valve Fault'
      AND cond.variable_name = 'sadb_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'telemetry_value' AND cond.comparison_value = 'radb_1'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- ---------------------------------------------------------
-- F. Efficiency & CBM
-- ---------------------------------------------------------
-- U-F1 | Poor Efficiency (kW per Ton) | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Poor Efficiency (kW per Ton)', 'moderate', NULL, NULL,
    $rec$Condenser, charge, airflow - efficiency decay is the aggregate of all three.$rec$,
    $desc$The unit is using far more electricity than it should for the cooling it delivers. This is the best single overall health number there is - it goes bad when charge, airflow, or the condenser goes bad, so it gives early warning even when nothing else has tripped yet.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Poor Efficiency (kW per Ton)');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Poor Efficiency (kW per Ton)'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '20'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Poor Efficiency (kW per Ton)'
      AND cond.variable_name = 'kwatts' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'equipment_info_value' AND cond.comparison_value = 'tonnage * 1.8'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- U-F2 | Low Delivered Capacity Per Ton | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT 'Low Delivered Capacity Per Ton', 'moderate', NULL, NULL,
    $rec$Work the causes in order: charge, airflow, condenser, then compressor wear.$rec$,
    $desc$The unit is delivering only a fraction of the cooling it is rated for. Like the efficiency number this is a symptom rather than a cause, so work through charge, airflow, and the condenser to find out why.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = 'Low Delivered Capacity Per Ton');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Delivered Capacity Per Ton'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '20'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Delivered Capacity Per Ton'
      AND cond.variable_name = 'btuh_total' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'equipment_info_value' AND cond.comparison_value = 'tonnage * 8'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = 'Low Delivered Capacity Per Ton'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '55'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- ===========================================================
-- E-* rules: Economizer Insights (units where a cooling call
-- can be satisfied by free/outdoor-air cooling)
-- ===========================================================

-- E-01 | [ECON] No Mechanical Cooling When Required | severity=critical | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 5 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT '[ECON] No Mechanical Cooling When Required', 'critical', NULL, NULL,
    $rec$Contactor, run capacitor, windings, tripped overload, or loss of charge.$rec$,
    $desc$It is warm enough outside that outdoor air cannot do the cooling on its own, so the compressor has to run - and it is not running. This check matters on an economizer unit, because on a mild day an idle compressor is completely normal behaviour, not a fault.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = '[ECON] No Mechanical Cooling When Required');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] No Mechanical Cooling When Required'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '15'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] No Mechanical Cooling When Required'
      AND cond.variable_name = 'oadb_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '70'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] No Mechanical Cooling When Required'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '60'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- E-02 | [ECON] Free Cooling Available But Not Used | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT '[ECON] Free Cooling Available But Not Used', 'moderate', NULL, NULL,
    $rec$Economizer actuator, linkage, and changeover setpoint.$rec$,
    $desc$It is cool and dry enough outside to cool the building with outdoor air for free, but the damper is shut and the compressor is running anyway. You are paying for cooling that was available at no cost. Usually a stuck damper or a dead actuator motor.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = '[ECON] Free Cooling Available But Not Used');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Free Cooling Available But Not Used'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Free Cooling Available But Not Used'
      AND cond.variable_name = 'delta_h' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '4'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Free Cooling Available But Not Used'
      AND cond.variable_name = 'oapercent' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '30'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Free Cooling Available But Not Used'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '55'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- E-03 | [ECON] Economizer Open in Cold Weather | severity=moderate | type=heat
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT '[ECON] Economizer Open in Cold Weather', 'moderate', NULL, NULL,
    $rec$Damper actuator, linkage, and minimum-position setting.$rec$,
    $desc$The outdoor air damper is wide open in cold weather while the unit is trying to heat. You are paying to heat outdoor air, and there is a coil freeze risk on top of the cost.$desc$,
    'heat'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = '[ECON] Economizer Open in Cold Weather');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Economizer Open in Cold Weather'
      AND cond.variable_name = 'time_in_heating' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '15'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Economizer Open in Cold Weather'
      AND cond.variable_name = 'oapercent' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '40'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Economizer Open in Cold Weather'
      AND cond.variable_name = 'oadb_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '45'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- E-04 | [ECON] Damper Stuck — Mixed Air Does Not Track | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT '[ECON] Damper Stuck — Mixed Air Does Not Track', 'moderate', NULL, NULL,
    $rec$Verify actual damper position against the commanded position. Check linkage and actuator.$rec$,
    $desc$The controls say the damper is open and pulling in cool outdoor air, but the temperature inside the unit says it is not. The damper is reporting a position it is not actually at.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = '[ECON] Damper Stuck — Mixed Air Does Not Track');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Damper Stuck — Mixed Air Does Not Track'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Damper Stuck — Mixed Air Does Not Track'
      AND cond.variable_name = 'oapercent' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '50'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Damper Stuck — Mixed Air Does Not Track'
      AND cond.variable_name = 'oadb_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '60'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Damper Stuck — Mixed Air Does Not Track'
      AND cond.variable_name = 'madb_1' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'telemetry_value' AND cond.comparison_value = 'radb_1 - 3'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- E-05 | [ECON] Liquid Floodback | severity=critical | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 10 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT '[ECON] Liquid Floodback', 'critical', NULL, NULL,
    $rec$Metering device, charge, evaporator airflow.$rec$,
    $desc$Same as the standard floodback alert, with one extra check that the compressor really is running. On an economizer unit the compressor spends long stretches off while the system is still cooling, and without that check this alert would go off constantly on a perfectly healthy unit.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = '[ECON] Liquid Floodback');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Liquid Floodback'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '15'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Liquid Floodback'
      AND cond.variable_name = 'slcsuper_heat_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '5'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Liquid Floodback'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '55'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- E-06 | [ECON] Loss of Cooling Capacity | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT '[ECON] Loss of Cooling Capacity', 'moderate', NULL, NULL,
    $rec$Charge, metering device, compressor valve condition. Confirm the economizer is not introducing warm outdoor air.$rec$,
    $desc$The compressor is confirmed running but the air is barely being cooled. The confirmed-running part is essential here - without it this would fire every time the economizer handled the cooling on its own, which is the single most common false alarm on these units.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = '[ECON] Loss of Cooling Capacity');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Loss of Cooling Capacity'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '20'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Loss of Cooling Capacity'
      AND cond.variable_name = 'delta_t' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '12'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Loss of Cooling Capacity'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '55'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- E-07 | [ECON] Power Factor Collapse | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 10 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT '[ECON] Power Factor Collapse', 'moderate', NULL, NULL,
    $rec$Run capacitor, then windings and mechanical binding.$rec$,
    $desc$An electrical health reading has dropped while the compressor is confirmed running. On an economizer unit the fan runs for long stretches with the compressor off, so without that confirmation you would mostly be measuring the fan.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = '[ECON] Power Factor Collapse');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Power Factor Collapse'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '10'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Power Factor Collapse'
      AND cond.variable_name = 'pf' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '0.7'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Power Factor Collapse'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '55'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;

-- E-08 | [ECON] Low Delivered Capacity Per Ton | severity=moderate | type=cool
-- Debounce (not modeled in schema, kept here for reference): occurs at least 1 time(s) In each of the last 15 Minute(s)
INSERT INTO rules.rule_definitions (title, severity, system_type, device_id, recommendation, description, type)
SELECT '[ECON] Low Delivered Capacity Per Ton', 'moderate', NULL, NULL,
    $rec$Charge, airflow, condenser, then compressor wear.$rec$,
    $desc$The unit is delivering much less cooling than its size suggests, with the compressor confirmed running. Free cooling makes the mechanical cooling numbers look low quite legitimately, so the confirmation is what keeps this honest.$desc$,
    'cool'
WHERE NOT EXISTS (SELECT 1 FROM rules.rule_definitions WHERE title = '[ECON] Low Delivered Capacity Per Ton');

INSERT INTO rules.sub_rule_conditions (rule_id, set_number, condition_id)
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Low Delivered Capacity Per Ton'
      AND cond.variable_name = 'time_in_cooling' AND cond.operator = 'is_greater_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '20'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Low Delivered Capacity Per Ton'
      AND cond.variable_name = 'btuh_total' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'equipment_info_value' AND cond.comparison_value = 'tonnage * 8'
UNION ALL
SELECT rd.id, 1, cond.id
    FROM rules.rule_definitions rd, rules.conditions cond
    WHERE rd.title = '[ECON] Low Delivered Capacity Per Ton'
      AND cond.variable_name = 'slcsat_temp_1' AND cond.operator = 'is_less_than'
      AND cond.value_type = 'custom' AND cond.comparison_value = '55'
ON CONFLICT (rule_id, set_number, condition_id) DO NOTHING;
