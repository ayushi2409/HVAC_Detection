# src/utils/physics_mode_resolver.py

## File overview

Infers device operating mode from physics (sensor readings) when call flags
(`callForCool`/`callForHeat`) don't indicate an active mode. Used as the
idle-mode fallback by `PredictionPipeline.run` and by
`TelemetryPredictionTestAPI`.

## `PhysicsModeResolver`

Holds `device_id` for the life of one resolution — reused by both methods
below.

### `load_query_filter_for_mode`

Loads the `QueryFilterConfig` for a given mode string, scoped to this
resolver's device. Falls back to `DEFAULT_QUERY_FILTER` if the device's
config can't be read (e.g. no config file yet for this device/mode).

### `resolve_mode`

Checks cool-then-heat physics match via `ModeDetector`. If a mode matches,
requires it to have been physically stable for at least that mode's
configured `time_threshold` minutes (via `get_physics_stable_since`) before
returning it — otherwise reports `DeviceMode.IDLE` while stabilization is
still in progress. Records the first physics-inferred mode via
`update_physics_inferred_mode` as soon as one is detected, independent of
whether it's already stable.
