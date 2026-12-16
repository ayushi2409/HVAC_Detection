# src/models/registered_model_predictor.py

## File overview

Looks up a device's registered trained-model row and runs inference against
it. `model_label` (the on-demand training/inference label, `config.MODEL_LABEL`
in practice) is held as instance state since every current caller constructs
one predictor per label and reuses it across both methods.

## `RegisteredModelPredictor`

### `find_registry_rows`

Prefers `trained_model.mode` matching `device_mode`; then rows whose
`model_path` contains the mode directory segment; finally any row for
device+label (oldest deployments, before per-row `mode` was tracked).

### `run_prediction`

Loads the model from the latest registry row's path and runs the `test`
command via `model_manager.execute`; returns the single prediction dict or
`None`. Falls back to this predictor's `model_label` if the registry row's
own `label` is missing or unsupported.
