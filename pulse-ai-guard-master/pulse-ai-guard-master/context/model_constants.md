# config/model_constants.py

## File overview

Constants shared by regression models (metadata keys, default
hyperparameters), and the single source of truth for the model name,
on-demand training/inference label, and alert-probability threshold used
across the API, trainer, and bulk analysis entry points.

## `TrainValidateMetrics`

Train/validate summaries use dynamic keys: `avg_{prefix}`,
`residual_std_{prefix}`, `{prefix}_3sigma`.

## `MODEL_NAME`, `MODEL_LABEL`, `MODEL_THRESHOLD`

Single source of truth for the model name, on-demand training/inference
label, and alert-probability threshold shared across the API, trainer, and
bulk analysis entry points.

## `RETRAIN_INTERVAL_DAYS`

Skip retraining a device/label/mode combination if a `trained_model` row was
already created within this many days.

## `CACHE_MODEL_LABEL`

Labels to warm into the RF bundle cache at app startup; derived from
`MODEL_LABEL`.
