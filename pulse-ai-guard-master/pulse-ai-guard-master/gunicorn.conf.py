"""Gunicorn config for the Pulse AI Guard Flask API.

Run with:
    gunicorn -c gunicorn.conf.py src.app:app

Concurrency model: a single process with multiple threads (``gthread``
worker class), not multiple worker *processes*. This is deliberate - nothing
in this pipeline is CPU-bound (DB writes and the LLM diagnosis call are
I/O-bound; single-row ML inference is cheap), so threads give enough
ingest concurrency without paying for:

  - N copies of the warmed RF model cache / Flask-Caching ``SimpleCache``
    (each gunicorn worker *process* would load its own copy into memory -
    see ``_warm_rf_cache_from_db`` in ``src/app.py``), and
  - a rotation race across processes on the per-device
    ``TimedRotatingFileHandler`` log files (``config/logging_config.py``),
    since multiple processes would each hold their own handler pointed at
    the same file.

If a future bottleneck turns out to be CPU-bound after all, revisit
``GUNICORN_WORKERS`` - but that reintroduces both problems above and would
need the log handler and cache-warming strategy reworked first.
"""

import os

bind = f"0.0.0.0:{os.environ.get('FLASK_PORT', '4433')}"
workers = int(os.environ.get("GUNICORN_WORKERS", "1"))
worker_class = "gthread"
threads = int(os.environ.get("GUNICORN_THREADS", "8"))

# Per-request timeout: kills+restarts a worker if a request thread goes
# silent for this long. Ingest requests should be fast (insert + a couple of
# cheap DB reads; prediction/LLM work happens off-thread) - set generously
# above expected worst case rather than tightly, since a spurious restart
# here drops any request in flight on that worker.
timeout = int(os.environ.get("GUNICORN_TIMEOUT", "60"))
graceful_timeout = int(os.environ.get("GUNICORN_GRACEFUL_TIMEOUT", "30"))

# The app already logs one line per request via its own `pulse.access`
# logger (config.logging_config.register_request_logging) - don't duplicate
# that with gunicorn's access log. Error/startup/crash logs still go to
# stderr, which the systemd unit already routes to the journal.
accesslog = None
errorlog = "-"


def worker_exit(server, worker):
    """Drain queued/in-flight background prediction jobs before this worker
    process exits, so systemd's ``TimeoutStopSec`` gives them a chance to
    finish instead of being dropped on restart/reload. Belt-and-suspenders
    alongside the `atexit` hook in `src.utils.background_tasks`.
    """
    from src.utils.background_tasks import telemetry_task_dispatcher

    telemetry_task_dispatcher.shutdown()
