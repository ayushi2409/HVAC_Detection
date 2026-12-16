# src/utils/db/connection.py

## File overview

Shared DB helpers used across all db modules.

## Connection pooling

Every call site does `conn = connect_db(cfg); ...; conn.close()`. Historically
this opened (and TCP-handshook) a brand new Postgres connection per call,
which becomes a bottleneck/failure source once request concurrency goes up
(gunicorn workers/threads, background workers, etc.) — lots of concurrent
`connect()` calls can exhaust Postgres `max_connections` or simply add
latency that makes callers time out.

To avoid touching every call site, `connect_db` now borrows a connection
from a small pool (keyed by the DB config, via `_pool_key`/`_get_pool`) and
wraps it so `.close()` releases it back to the pool instead of closing the
socket. Everything else (`cursor()`, `commit()`, `rollback()`, attribute
access, etc.) passes through unchanged to the real psycopg2 connection.

## `_PooledConnection`

Thin proxy around a pooled psycopg2 connection.

Behaves like a normal connection for callers (cursor/commit/rollback/etc.
all forward to the underlying connection), but `.close()` returns the
connection to the pool instead of closing it.

### `close`

- Ends any open transaction (`conn.rollback()`) before the connection goes
  back to the pool so the next borrower never inherits uncommitted state.
- The rollback is wrapped so failure there is non-fatal: the connection
  still goes back to the pool even if rollback fails (e.g. connection
  already broken). Logged at debug level for diagnosis rather than silently
  swallowed.

## `connect_db`

Borrow a pooled psycopg2 connection using a typed `DbConfig` dict.

Returned object behaves like a normal connection; callers should keep
calling `.close()` in a `finally` block as before — that now returns the
connection to the pool rather than closing the socket.

## `discard_inherited_connection_pools_after_fork`

Drop (without closing) any pool inherited across an `os.fork()`.

A forked child shares the parent's open TCP sockets, so letting it reuse an
inherited pool risks two processes writing to the same psycopg2 connection
at once and corrupting the wire protocol for both — and if `_pools_lock`
happened to be held by a non-forking thread at fork time, the child would
inherit it locked forever with no thread left to release it. Replacing both
globals (rather than clearing/acquiring them) sidesteps that stuck-lock case
entirely. The child never calls `.close()` on the inherited connections so
the parent's sockets are left intact; the now-unreachable objects are simply
dropped, and a fresh pool is opened lazily on this process's first
`connect_db` call.

Registered once (at module scope, via `os.register_at_fork`) so it runs
automatically in every child, including ones spawned by
`src.utils.background_tasks`.

## `serialize_value`

Convert DB values to JSON-serializable types.
