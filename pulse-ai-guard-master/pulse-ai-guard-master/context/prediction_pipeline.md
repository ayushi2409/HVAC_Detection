# src/api/prediction_pipeline.py

## File overview

The single orchestration point for one telemetry row's inference decision:
resolve device mode (call flags, falling back to physics), gate on minimum
call duration, look up the registered model, and run prediction — or fall
back to rule-based diagnosis when no model is registered.

## `PredictionPipeline`

Holds no constructor-injected state — `PredictionPipeline` is constructed
from exactly one call site in the codebase (`telemetry_ingestion.py`'s
`PredictionPipeline().run(...)`), always with zero arguments, and nothing
ever overrides its collaborators with a fake. Rather than carry unused
injection points, `run` and `run_rule_based_fallback_diagnosis` each
construct the collaborators they need locally, only when they need them:
`run` builds a fresh `RegisteredModelPredictor(MODEL_LABEL)`;
`run_rule_based_fallback_diagnosis` builds a fresh `RuleEngine()` and
`RuleFaultReporter()`.

This matters most for `RuleFaultReporter()`, which builds a `GptService()`,
which builds a live `AzureOpenAI` client: constructing that eagerly (e.g. in
an `__init__` that always runs) would pay that cost — and risk a hard
failure if Azure credentials aren't configured — on every telemetry row,
even while the call site that would ever use it stays disabled (see below).

### `run`

Resolves `device_mode` from call flags, falling back to
`PhysicsModeResolver` when idle and returning early if physics hasn't
stabilized yet. Below `MINIMUM_CALL_MINUTES_BEFORE_PREDICTION` minutes of
call time, skips prediction entirely (too little data to trust). Looks up
the model registry and runs prediction if found.

The rule-based-fallback call
(`self.run_rule_based_fallback_diagnosis(...)`) on the "no registry rows"
path is **temporarily commented out** — this is pre-existing behavior
carried over from the original `run_prediction_pipeline`, not an oversight
introduced by this refactor. It's expected to be re-enabled in a future
change; until then, leave it disabled.

### `run_rule_based_fallback_diagnosis`

Loads the device profile, finds matching rules via a fresh `RuleEngine()`,
and if any matched, requests an LLM diagnosis via a fresh
`RuleFaultReporter()`. Currently unreachable in production (see the disabled
call site in `run` above) but kept fully implemented since it's a working,
previously-tested path — and because the call site is expected to be
re-enabled later, not removed.
