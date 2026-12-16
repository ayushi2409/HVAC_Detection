# src/utils/background_tasks.py

## File overview

Background task execution for decoupling slow/optional work from the request path.

Use this for work that:
- does not need to complete before we respond to the caller, and
- is acceptable to lose if the process restarts while the job is queued or
  in-flight (deploys, crashes, OOM-kills) — see `TelemetryTaskDispatcher.shutdown`
  for how we minimize that window.

Do NOT use this for anything that must durably happen before responding to
the caller (e.g. persisting the raw telemetry row) — that must stay
synchronous in the request path so a failure can be reported back with a
retriable error instead of silently vanishing.

**Architecture**: a hybrid process + thread matrix, sized as
`TELEMETRY_WORKER_PROCESSES` (default 3) OS processes, each running
`TELEMETRY_THREADS_PER_PROCESS` (default 27) single-thread executors — e.g.
81 independent, strictly-serial queues in total. This solves two different
problems that used to be conflated on one process's thread pool:

- CPU parallelism for ML prediction, which a single-process thread pool
  can't give us (the GIL serializes CPU-bound work across threads) —
  spreading work across real OS processes uses multiple cores.
- The "noisy neighbor" effect of the rule-triggered LLM diagnosis call
  (`RuleFaultReporter` / `GlmService`, ~15s of blocking network I/O):
  since every device is pinned to exactly one thread among the 81, a slow
  LLM call only ever blocks that one device's queue, never the other 80.

`TelemetryTaskDispatcher.route_device_to_global_bucket` hashes device_id
with `zlib.crc32` (stable across process restarts, unlike Python's
randomized `hash()`) into one of `total_queues` buckets, then
`global_bucket % worker_process_count` picks the OS process and
`global_bucket // worker_process_count` picks that process's local thread
executor. Every telemetry row for a given device_id always lands on the same
(process, thread) pair for the life of the app, so rows for that device are
strictly serialized against each other — which is what makes the fault
cooldown (`FAULT_COOLDOWN_HOURS` in `src.utils.rule_fault_reporter` /
`src.utils.test_reporter`) correct: two rows for the same device can never
run `run_prediction_pipeline` concurrently and both race past the "any
recent fault?" check before either has written one.

Because that per-device serialization is guaranteed by routing alone, the LLM
call inside `RuleFaultReporter` is expected to stay a plain, synchronous,
blocking call — there is no need for `async`/`await` or a second queue in
front of it; introducing one would just add complexity without buying any
extra concurrency (the device's single thread has nothing else to do while it
waits anyway).

The queue lives at exactly one place: `TelemetryTaskDispatcher.submit_task`,
called from `src.api.telemetry_ingestion.ingest_telemetry_batch` right after
a telemetry row is persisted. Nothing deeper in the pipeline (rule engine,
LLM reporter, model prediction) should introduce another queue or event loop.

**Process-boundary caveats** this module accounts for (see the two
`os.register_at_fork` calls in `src.utils.db.connection` and
`config.logging_config` for the mechanics):
- The child processes are started with the `fork` context, so each one
  briefly shares the parent's open DB connection pool and per-device log
  file handles at the moment of fork. Both modules discard that inherited
  state in the child so it lazily rebuilds its own pool/handles instead of
  two processes fighting over the same sockets/files.
- Each child re-runs `setup_logging()` so its root log handler is its own
  file object rather than one shared (and raced on nightly rotation) with
  the parent.
- Process spawning is deferred to the first call to `submit_task` (not
  done at import time) so it only ever happens once this module — and
  everything it will be asked to run — has finished importing.

## `BackgroundTaskPayload`

One queued unit of work, as pickled onto a worker process's queue.

## `TelemetryTaskDispatcher`

Routes telemetry background jobs onto a hybrid process + thread matrix.
See the file overview above for the full architecture. One instance is
created at module scope (`telemetry_task_dispatcher`, cheap: just reads
config), but the actual OS processes are only started lazily, on the first
call to `submit_task` — see `start_process_matrix_once`.

### `route_device_to_global_bucket`

Hashes `device_id` with `zlib.crc32` into a stable bucket in `[0, total_queues)`.
crc32 is used instead of Python's built-in `hash()` because the latter is
randomized per-process (via `PYTHONHASHSEED`), which would remap every
device to a different bucket on each restart.

### `start_process_matrix_once`

Spawn the worker process matrix on the first call; a no-op after that.
Deferred rather than done at import time so it only ever runs once this
module — and every module its queued tasks will need — has fully finished
importing (see file overview).

### `run_worker_process`

Entry point for one child OS process — runs until it reads the `None`
sentinel, then drains and exits. Builds `threads_per_process` single-thread
executors so every telemetry row for a given device_id (pinned to one
executor here, see `route_device_to_global_bucket`) is strictly serialized
against the previous row for that same device.

### `run_task`

Run one payload's `fn` on its dedicated thread.
Binds `device_id` for the duration of the call so every log line emitted by
`fn` (and anything it calls) is tagged and routed to that device's per-device
log file, the same way it would be on the request thread. Exceptions are
caught and logged here so one failing job can never take down a worker
thread silently.

### `submit_task`

Run `fn(*args, **kwargs)` on the background worker thread dedicated to this
device_id's bucket (see `route_device_to_global_bucket`), so it can never
run concurrently with another job for the same device.

### `count_pending_tasks`

Best-effort count of jobs queued but not yet picked up by a child process,
summed across all process queues. Does not include jobs already handed to a
child's local thread executors — those live in another process's memory and
aren't cheaply observable from here.

### `shutdown`

Signal every worker process to drain and stop. Call this on process
shutdown (SIGTERM) so systemd's `TimeoutStopSec` gives in-flight/queued
predictions a chance to finish instead of being silently dropped when the
process restarts.

Idempotent — multiple shutdown hooks (gunicorn's `worker_exit`, the
dev-server signal handler, this module's own `atexit`) may all fire in the
same process; only the first one actually drains and logs.

## Module-level `atexit.register(telemetry_task_dispatcher.shutdown)`

Safety net so draining happens on normal interpreter exit regardless of
entrypoint (dev server via `scripts/run_flask.py`, or gunicorn worker
processes via `gunicorn.conf.py`'s `worker_exit` hook). `shutdown()` is safe
to call more than once. Note this only fires on a *clean* exit (e.g. code
reaching `sys.exit()`) — a raw, unhandled SIGKILL/SIGTERM would still skip
it, which is why both entrypoints also install their own graceful
signal/hook handling rather than relying on this alone.
