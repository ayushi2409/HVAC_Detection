# config/logging_config.py

## File overview

Central logging setup: console + daily rotating log files.

Adds a global *device_id* context that every log record carries automatically,
so logs emitted from worker threads (training, telemetry fetch, mode detection,
etc.) can be traced back to the device they belong to even when many devices
are processed in parallel.

Use `bind_device_id` (context manager) around code that operates on a
specific device. Any `logger.info(...)` call made inside the scope —
including in helper modules — will be stamped with that device id by the
LogRecord factory installed below.

## `_device_handlers` / `_device_handlers_lock`

Cache of device_id -> handler; guarded by `_device_handlers_lock` for thread
safety.

## Device-id context

Stamped onto every `LogRecord` by the factory installed via
`_install_device_record_factory`. `ContextVar`s are thread- and task-safe,
so concurrent workers in a `ThreadPoolExecutor` each see only their own
device_id.

## `_install_device_record_factory`

Install a LogRecord factory that stamps `device_id` on every record.

Safe to call multiple times — installs at most once per process. Done at
import time so even modules logged during early start-up carry the field
and the `%(device_id)s` placeholder in the formatter never fails.

## `bind_device_id`

Bind `device_id` to the current execution context for the scope.

Every log record emitted inside the `with` block — including from helper
modules invoked along the way — will be tagged with this device id.

## `current_device_id`

Return the device id bound to the current context (`'-'` when unset).

## `_DeviceFilter`

Allow only log records whose bound device_id matches this handler's device.

Reads `record.device_id`, which the LogRecordFactory installed above already
stamps from the `_DEVICE_ID_CTX` ContextVar (see `bind_device_id`). This
makes routing context-agnostic: it works identically whether the record was
emitted on a Flask request thread or a background worker thread
(ThreadPoolExecutor), unlike checking Flask's request-local `g`, which
doesn't exist outside a request context.

## `discard_inherited_device_handlers_after_fork`

Drop the device-handler registry inherited across an `os.fork()`.

A forked child inherits references to the parent's open per-device log file
handles, and if `_device_handlers_lock` happened to be held by a
non-forking thread at fork time, the child would inherit it locked forever
with no thread left to release it. Replacing both globals (rather than
clearing/acquiring them) sidesteps that stuck-lock case; each device handler
is then reattached lazily, with its own file handle, the next time this
child process logs for that device.

Registered once (at module scope, via `os.register_at_fork`) so it runs
automatically in every child, including ones spawned by
`src.utils.background_tasks`.

## `attach_device_handler`

Ensure a per-device rotating log file handler is attached to the root logger.

Safe to call on every request — handler is created once and reused.

## `setup_logging`

Configure the root logger with a daily-rotating file handler only.

Console (stdout) logging is intentionally omitted: it duplicates every
record into terminal scrollback / systemd's journal and drives RAM use when
many devices log at high frequency. Inspect logs via `tail -f logs/app.log`
(or the per-device files under `logs/Devices/`).

`log_filename` lets callers point a long-running process (e.g. the model
trainer) at its own rotating log file while still flowing every module's
records through the same root pipeline (and therefore the same device-id
tagging).

Flask/Werkzeug request lines are logged via `register_request_logging`, so
the `werkzeug` logger itself is dropped to `WARNING` here to avoid
duplicate/noisy request logging.

## `register_request_logging`

Log one line per HTTP request: method, path, status, duration.
