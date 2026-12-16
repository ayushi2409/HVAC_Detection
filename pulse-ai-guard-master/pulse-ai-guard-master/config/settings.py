"""Common settings used across the project. Load from env or defaults."""

import os
import pathlib
import re
from typing import TypedDict

from dotenv import load_dotenv

_PROJECT_ROOT = pathlib.Path(__file__).resolve().parent.parent
load_dotenv(_PROJECT_ROOT / ".env")


class DbConfig(TypedDict):
    host: str
    database: str
    user: str
    password: str
    port: int


PROD_DB_CONFIG: DbConfig = {
    "host": os.environ.get("PROD_DB_HOST", "localhost"),
    "database": os.environ.get("PROD_DB_NAME", "nclarity"),
    "user": os.environ.get("PROD_DB_USER", "user"),
    "password": os.environ.get("PROD_DB_PASSWORD", "password"),
    "port": int(os.environ.get("PROD_DB_PORT", "5432")),
}

ENV_DB_CONFIG: DbConfig = {
    "host": os.environ.get("ENV_DB_HOST", "localhost"),
    "database": os.environ.get("ENV_DB_NAME", "nclarity"),
    "user": os.environ.get("ENV_DB_USER", "user"),
    "password": os.environ.get("ENV_DB_PASSWORD", "password"),
    "port": int(os.environ.get("ENV_DB_PORT", "5432")),
}
