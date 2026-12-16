# src/utils/db/task_diagnosis_db.py

## File overview

DB-only reads/writes for the on-demand task-diagnosis endpoint
(`TaskDiagnosisAPI` / `TaskDiagnosisReporter`). Mirrors the style of
`src/utils/db/rules_db.py` (a small repository class, own connection per
call via `connect_db`) rather than the older plain-function modules
(`faults_db.py`, `telemetry_db.py`) — this is new code, not an extension of
those.

## `TaskDiagnosisRepository`

Telemetry lookup is deliberately split into two queries rather than one
`SELECT *`, so the row actually sent to the LLM only carries the columns
`config.xml` says matter for that device/mode — same principle
`fetch_telemetry_in_window` (`src/utils/db/telemetry_db.py`) already applies
for the trend-history CSV.

- `find_telemetry_lookup(device_id, ts_time)` — cheap `SELECT id,
  call_for_cool, call_for_heat` for an exact `device_id` + `ts_time` match.
  `ts_time` is a tz-aware `datetime` (UTC), passed straight to psycopg2 rather
  than pre-formatted into a naive string — psycopg2 adapts a tz-aware
  `datetime` to an explicit-offset literal cast to `timestamptz`
  (`'2026-09-15T13:42:37+00:00'::timestamptz`, confirmed via
  `psycopg2.extensions.adapt`), so the match is exact regardless of the
  connection's session `timezone` setting. `ai_fdd.telemetry_data.ts_time`
  itself is written as a naive string at ingest time
  (`convert_telemetry_to_db_record`, `src/data_formatter.py`) that only
  matches the *intended* UTC instant if the inserting session's timezone was
  also UTC — true in this deployment (confirmed against a real row:
  `psql` shows `ts_time` as `...+00`) but not something this side needed to
  assume once it sends an explicit offset. Exists purely to resolve
  `telemetry_id` and the call flags needed to pick `device_mode` *before*
  `config.xml` can be resolved
  (mode-specific `config.xml` overrides live under
  `<device>/<mode>/config.xml`, see `config/paths.py:Paths`) — `call_for_cool`
  is not itself listed in `config/config.xml`'s `VariableConfig`, so it can't
  come from the config.xml-scoped query below.
- `find_scoped_telemetry_row(telemetry_id, config_file)` — same
  column-selection pattern as `fetch_telemetry_in_window`
  (`get_columns_from_config(config_file)`, `config/config_reader.py`),
  keyed by `id` instead of a time window. Always force-includes
  `device_id`/`call_for_cool`/`call_for_heat` regardless of whether
  `config.xml` lists them, so the row stays self-consistent even though
  `device_mode` was already resolved from `find_telemetry_lookup`.
- `find_fault_rows(telemetry_id, device_id)` — every `ai_fdd.faults` row
  already generated for that reading (the "already diagnosed" case).
  Applies `serialize_value` (`src/utils/db/connection.py`) to every field so
  the result is directly `jsonify`-able (datetimes -> ISO strings, etc.),
  matching how `faults_db.py` prepares rows before turning them into
  dataclasses.
- `insert_task(device_id, telemetry_id, merged_fields)` — one `INSERT INTO
  ai_fdd.tasks` from a `MergedTaskFields` (`src/utils/task_types.py`),
  `RETURNING` the full row back as a `TaskDiagnosisRow`. Empty
  `recommendation_checks`/`possible_cause` tuples are stored as `NULL`
  rather than `{}`; `key_telemetry` is `json.dumps`-encoded before insert
  (matching `faults_db.insert_fault`) since it's a JSONB column, and
  psycopg2 hands it back already parsed into a dict on the `RETURNING` read.
