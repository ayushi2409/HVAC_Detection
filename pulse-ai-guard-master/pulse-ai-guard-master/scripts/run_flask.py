"""Run the Flask app on port 5000 for browser access."""

import signal
import sys
from pathlib import Path
import os

# Ensure project root is on path
_project_root = Path(__file__).resolve().parent.parent
if str(_project_root) not in sys.path:
    sys.path.insert(0, str(_project_root))

from src.app import app
from src.utils.background_tasks import telemetry_task_dispatcher


def env_flag(name: str, default: bool = False) -> bool:
    value = os.environ.get(name)
    if value is None:
        return default
    return value.strip().lower() in ("1", "true", "yes", "on")


def _handle_termination_signal(signum, frame):
    # systemd sends SIGTERM to stop/restart the service. Drain queued/in-flight
    # background prediction jobs first (bounded by the systemd unit's
    # TimeoutStopSec) instead of dropping them silently when the process exits.
    telemetry_task_dispatcher.shutdown()
    sys.exit(0)


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, _handle_termination_signal)
    signal.signal(signal.SIGINT, _handle_termination_signal)
    port = int(os.environ.get("FLASK_PORT", 4433))
    debug = env_flag("FLASK_DEBUG", default=False)
    # use_reloader only with debug; otherwise systemd would see two processes.
    app.run(host="0.0.0.0", port=port, debug=debug, use_reloader=debug)
