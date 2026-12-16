import base64
import logging
import os
import threading
from decimal import Decimal
from datetime import date, datetime
from typing import Any

from psycopg2 import pool as pg_pool
from psycopg2.extensions import connection as PgConnection

from config.settings import DbConfig

logger = logging.getLogger(__name__)

_pools: dict[tuple, "pg_pool.ThreadedConnectionPool"] = {}
_pools_lock = threading.Lock()


def _pool_key(config: DbConfig) -> tuple:
    return (config["host"], config["port"], config["database"], config["user"])


def _get_pool(config: DbConfig) -> "pg_pool.ThreadedConnectionPool":
    key = _pool_key(config)
    existing = _pools.get(key)
    if existing is not None:
        return existing
    with _pools_lock:
        existing = _pools.get(key)
        if existing is not None:
            return existing
        minconn = int(os.environ.get("DB_POOL_MIN_CONN", "1"))
        maxconn = int(os.environ.get("DB_POOL_MAX_CONN", "20"))
        created = pg_pool.ThreadedConnectionPool(
            minconn,
            maxconn,
            host=config["host"],
            database=config["database"],
            user=config["user"],
            password=config["password"],
            port=config["port"],
        )
        _pools[key] = created
        return created


class _PooledConnection:
    def __init__(self, owning_pool: "pg_pool.ThreadedConnectionPool", conn: PgConnection) -> None:
        self._pool = owning_pool
        self._conn = conn

    def close(self) -> None:
        conn = self._conn
        try:
            if not conn.closed:
                conn.rollback()
        except Exception:
            logger.debug("Failed to rollback pooled connection before returning to pool", exc_info=True)
        self._pool.putconn(conn)

    def __getattr__(self, name: str) -> Any:
        return getattr(self._conn, name)


def connect_db(config: DbConfig) -> PgConnection:
    owning_pool = _get_pool(config)
    conn = owning_pool.getconn()
    return _PooledConnection(owning_pool, conn)  # type: ignore[return-value]


def discard_inherited_connection_pools_after_fork() -> None:
    global _pools, _pools_lock
    _pools = {}
    _pools_lock = threading.Lock()


os.register_at_fork(after_in_child=discard_inherited_connection_pools_after_fork)


def serialize_value(v: Any) -> Any:
    if v is None:
        return None
    if isinstance(v, (datetime, date)):
        return v.isoformat()
    if isinstance(v, Decimal):
        return float(v)
    if isinstance(v, bytes):
        return base64.b64encode(v).decode("ascii")
    return v
