from __future__ import annotations

import contextlib
import logging
import os
import threading
import time
from contextvars import ContextVar
from logging.handlers import TimedRotatingFileHandler
from pathlib import Path


_device_handlers: dict[str, logging.Handler] = {}
_device_handlers_lock = threading.Lock()


_DEVICE_ID_CTX: ContextVar[str] = ContextVar("pulse_device_id", default="-")
_DEVICE_FACTORY_INSTALLED_ATTR = "_pulse_device_record_factory_installed"


def _install_device_record_factory() -> None:
    if getattr(logging, _DEVICE_FACTORY_INSTALLED_ATTR, False):
        return
    base_factory = logging.getLogRecordFactory()

    def factory(*args, **kwargs):  # type: ignore[no-untyped-def]
        record = base_factory(*args, **kwargs)
        record.device_id = _DEVICE_ID_CTX.get()
        return record

    logging.setLogRecordFactory(factory)
    setattr(logging, _DEVICE_FACTORY_INSTALLED_ATTR, True)


_install_device_record_factory()


@contextlib.contextmanager
def bind_device_id(device_id: str):
    token = _DEVICE_ID_CTX.set(device_id)
    try:
        yield
    finally:
        _DEVICE_ID_CTX.reset(token)


def current_device_id() -> str:
    return _DEVICE_ID_CTX.get()


class _DeviceFilter(logging.Filter):
    def __init__(self, device_id: str) -> None:
        super().__init__()
        self.device_id = device_id

    def filter(self, record: logging.LogRecord) -> bool:
        return getattr(record, "device_id", "-") == self.device_id


def _get_log_formatter() -> logging.Formatter:
    return logging.Formatter(
        "%(asctime)s | %(levelname)s | device=%(device_id)s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )


def discard_inherited_device_handlers_after_fork() -> None:
    global _device_handlers, _device_handlers_lock
    _device_handlers = {}
    _device_handlers_lock = threading.Lock()


os.register_at_fork(after_in_child=discard_inherited_device_handlers_after_fork)


def attach_device_handler(device_id: str) -> None:
    if device_id in _device_handlers:
        return
    with _device_handlers_lock:
        if device_id in _device_handlers:
            return
        log_dir = Path(os.environ.get("LOG_DIR", "logs")) / "Devices" / device_id
        log_dir.mkdir(parents=True, exist_ok=True)
        backup_count = int(os.environ.get("LOG_RETENTION_DAYS", "30"))
        level_name = os.environ.get("LOG_LEVEL", "INFO").upper()
        level = getattr(logging, level_name, logging.INFO)

        handler = TimedRotatingFileHandler(
            log_dir / f"{device_id}.log",
            when="midnight",
            backupCount=backup_count,
            encoding="utf-8",
        )
        handler.setFormatter(_get_log_formatter())
        handler.setLevel(level)
        handler.addFilter(_DeviceFilter(device_id))

        logging.getLogger().addHandler(handler)
        _device_handlers[device_id] = handler


def setup_logging(log_filename: str = "app.log") -> None:
    log_dir = Path(os.environ.get("LOG_DIR", "logs"))
    log_dir.mkdir(parents=True, exist_ok=True)

    level_name = os.environ.get("LOG_LEVEL", "INFO").upper()
    level = getattr(logging, level_name, logging.INFO)
    backup_count = int(os.environ.get("LOG_RETENTION_DAYS", "30"))

    formatter = _get_log_formatter()

    file_handler = TimedRotatingFileHandler(
        log_dir / log_filename,
        when="midnight",
        backupCount=backup_count,
        encoding="utf-8",
    )
    file_handler.setFormatter(formatter)
    file_handler.setLevel(level)

    root = logging.getLogger()
    root.setLevel(level)
    for handler in list(root.handlers):
        root.removeHandler(handler)
    root.addHandler(file_handler)

    logging.getLogger("werkzeug").setLevel(logging.WARNING)


def register_request_logging(app) -> None:
    access_logger = logging.getLogger("pulse.access")

    @app.before_request
    def _record_request_start():
        from flask import g as request_context

        request_context._request_start = time.perf_counter()

    @app.after_request
    def _log_request(response):
        from flask import g as request_context, request

        start = getattr(request_context, "_request_start", None)
        duration_ms = (time.perf_counter() - start) * 1000 if start is not None else -1
        access_logger.info(
            "%s %s | status=%s | duration_ms=%.1f",
            request.method,
            request.path,
            response.status_code,
            duration_ms,
        )
        return response
