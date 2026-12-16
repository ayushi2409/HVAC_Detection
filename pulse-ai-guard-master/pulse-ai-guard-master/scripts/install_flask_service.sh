#!/usr/bin/env bash
# Install or update the pulse-ai-guard Flask systemd unit.
#
# All configuration is read from the project's .env file (single source of
# truth). Any variable that isn't set in .env falls back to a sensible default.
#
# Two install scopes are supported (choose via PULSE_SYSTEMD_SCOPE in .env):
#
#   PULSE_SYSTEMD_SCOPE=user    (default; recommended for non-sudo users)
#     - Unit written to ~/.config/systemd/user/<name>.service
#     - Managed with:  systemctl --user <cmd> <name>
#     - No sudo required, EXCEPT for a one-time admin command per user:
#         sudo loginctl enable-linger <username>
#       so the service keeps running after logout and starts on boot.
#
#   PULSE_SYSTEMD_SCOPE=system  (needs sudo; only for admin-managed hosts)
#     - Unit written to /etc/systemd/system/<name>.service
#     - Managed with:  sudo systemctl <cmd> <name>
#     - Starts at system boot without needing linger.
#
# Usage:
#   ./scripts/install_flask_service.sh
#
# Optional override:
#   ENV_FILE=/path/to/.env ./scripts/install_flask_service.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEFAULT_PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="${ENV_FILE:-$DEFAULT_PROJECT_ROOT/.env}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Env file not found: $ENV_FILE" >&2
  exit 1
fi

# shellcheck disable=SC1090
set -a
source "$ENV_FILE"
set +a

PULSE_PROJECT_ROOT="${PULSE_PROJECT_ROOT:-$DEFAULT_PROJECT_ROOT}"
PULSE_USER="${PULSE_USER:-$USER}"
PULSE_GROUP="${PULSE_GROUP:-$PULSE_USER}"
PULSE_VENV="${PULSE_VENV:-/data/$PULSE_USER/venv}"
PULSE_SERVICE_NAME="${PULSE_SERVICE_NAME:-pulse-ai-guard-flask}"
PULSE_RESTART_SEC="${PULSE_RESTART_SEC:-10}"
PULSE_TIMEOUT_STOP_SEC="${PULSE_TIMEOUT_STOP_SEC:-45}"
PULSE_SYSTEMD_SCOPE="${PULSE_SYSTEMD_SCOPE:-user}"
FLASK_PORT="${FLASK_PORT:-4433}"
LOG_DIR="${LOG_DIR:-$PULSE_PROJECT_ROOT/logs}"

PYTHON_BIN="$PULSE_VENV/bin/python"
GUNICORN_BIN="$PULSE_VENV/bin/gunicorn"
ENV_FILE_ABS="$(cd "$(dirname "$ENV_FILE")" && pwd)/$(basename "$ENV_FILE")"

if [[ ! -x "$PYTHON_BIN" ]]; then
  echo "Python not found at $PYTHON_BIN — set PULSE_VENV in $ENV_FILE_ABS" >&2
  exit 1
fi

if [[ ! -x "$GUNICORN_BIN" ]]; then
  echo "gunicorn not found at $GUNICORN_BIN — install it in the venv (pip install -e .) first" >&2
  exit 1
fi

case "$PULSE_SYSTEMD_SCOPE" in
  user)
    UNIT_DIR="$HOME/.config/systemd/user"
    UNIT_PATH="$UNIT_DIR/${PULSE_SERVICE_NAME}.service"
    SYSTEMCTL="systemctl --user"
    WRITE_PREFIX=""
    INSTALL_TARGET="default.target"   # user manager's equivalent of multi-user.target
    ;;
  system)
    UNIT_DIR="/etc/systemd/system"
    UNIT_PATH="$UNIT_DIR/${PULSE_SERVICE_NAME}.service"
    SYSTEMCTL="sudo systemctl"
    WRITE_PREFIX="sudo"
    INSTALL_TARGET="multi-user.target"
    ;;
  *)
    echo "Invalid PULSE_SYSTEMD_SCOPE=$PULSE_SYSTEMD_SCOPE (expected 'user' or 'system')" >&2
    exit 1
    ;;
esac

MEMORY_MAX_LINE=""
if [[ -n "${PULSE_MEMORY_MAX:-}" ]]; then
  MEMORY_MAX_LINE="MemoryMax=$PULSE_MEMORY_MAX"
fi

# Build the unit content. User= / Group= are only valid in system scope;
# in user scope the manager already runs as the invoking user.
UNIT_CONTENT="$(
  echo "[Unit]"
  echo "Description=Pulse AI Guard Flask API"
  if [[ "$PULSE_SYSTEMD_SCOPE" == "system" ]]; then
    echo "After=network-online.target"
    echo "Wants=network-online.target"
  fi
  echo ""
  echo "[Service]"
  echo "Type=simple"
  if [[ "$PULSE_SYSTEMD_SCOPE" == "system" ]]; then
    echo "User=$PULSE_USER"
    echo "Group=$PULSE_GROUP"
  fi
  echo "WorkingDirectory=$PULSE_PROJECT_ROOT"
  echo "EnvironmentFile=-$ENV_FILE_ABS"
  echo "ExecStart=$GUNICORN_BIN -c gunicorn.conf.py src.app:app"
  echo "Restart=on-failure"
  echo "RestartSec=$PULSE_RESTART_SEC"
  echo "TimeoutStopSec=$PULSE_TIMEOUT_STOP_SEC"
  if [[ -n "$MEMORY_MAX_LINE" ]]; then
    echo "$MEMORY_MAX_LINE"
  fi
  echo "StandardOutput=journal"
  echo "StandardError=journal"
  echo "SyslogIdentifier=$PULSE_SERVICE_NAME"
  echo ""
  echo "[Install]"
  echo "WantedBy=$INSTALL_TARGET"
)"

if [[ "$PULSE_SYSTEMD_SCOPE" == "user" ]]; then
  mkdir -p "$UNIT_DIR"
  printf '%s\n' "$UNIT_CONTENT" > "$UNIT_PATH"
else
  printf '%s\n' "$UNIT_CONTENT" | $WRITE_PREFIX tee "$UNIT_PATH" > /dev/null
fi

$SYSTEMCTL daemon-reload

echo "Installed $UNIT_PATH (scope: $PULSE_SYSTEMD_SCOPE)"
echo "Env file:   $ENV_FILE_ABS"
echo "Start with: $SYSTEMCTL enable --now $PULSE_SERVICE_NAME"
echo "Status:     $SYSTEMCTL status $PULSE_SERVICE_NAME"
echo "App logs:   tail -f $LOG_DIR/app.log"
echo "Journal:    journalctl${PULSE_SYSTEMD_SCOPE:+ --$PULSE_SYSTEMD_SCOPE} -u $PULSE_SERVICE_NAME -f"

if [[ "$PULSE_SYSTEMD_SCOPE" == "user" ]]; then
  echo ""
  echo "One-time (admin, needs sudo) so the service survives logout and starts at boot:"
  echo "  sudo loginctl enable-linger $USER"
fi
