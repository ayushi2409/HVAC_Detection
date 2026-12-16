# src/models/model_manager.py

## File overview

Model factory and the train/validate/test entry point shared by the CLI
(`src/main.py`), `ModelTrainer`, and the prediction API (`src/api/routes.py`).

## `_available_model_paths`

Discover all trained labels available for the current device scope.

Validation can then run a one-day dataset against every trained model for
that device, instead of forcing the validation day range to match a label.

## `execute_train`

The train-only path, split out of `execute` so callers that need the training
outcome (`ModelTrainer.train_model_for_device_label`) get a precisely typed
`str | None` rejection reason instead of `execute`'s shared, imprecise return
type.

`execute` dispatches train/validate/test off a single `argparse.Namespace`,
and has no return-type annotation — `create_model`'s return type is just
`type` (the `MODEL_REGISTRY` value type), so nothing downstream of it
resolves precisely without narrowing. `execute_train` narrows this locally
with `assert isinstance(model, RandomForestRegressorModel)`, which lets
`model.train(...)`'s existing `tuple[TrainValidateMetrics, str | None]`
annotation flow through untouched — no cast required at the caller.

## `execute`

`execute`'s own "train" branch calls `execute_train` for its side effects
(training + `append_analysis_row`) but explicitly discards the return value
(`execute_train(...); return None`) rather than returning it. This isn't a
behavior change — the only caller that used to invoke `execute` for training
and read the result was `ModelTrainer` (which now calls `execute_train`
directly instead); `main.py`'s CLI path already discarded `execute`'s return
value for every command. Returning `execute_train`'s concrete `str | None`
from here instead would leak into `execute`'s own inferred return type, which
`src/api/routes.py` also consumes (for the `test` command) expecting
something indexable/`dict`-shaped — a concrete `str` in that union breaks
type-checking there even though it can never occur at runtime for a `test`
call.
