"""Flask application entry point."""

import logging
import os

import psycopg2
import psycopg2.extras
from flask import Flask, request, abort
from flask_cors import CORS

from config.config_reader import ConfigReader
from config.model_constants import CACHE_MODEL_LABEL, MODEL_NAME
from config.paths import Paths
from config.settings import ENV_DB_CONFIG
from src.utils.db.connection import connect_db
from src.api.routes import api_bp
import src.api.urls  # registers URL rules on api_bp
from src.extensions import cache
from config.logging_config import register_request_logging, setup_logging
from src.utils.model_io import load_rf_regressor_model, set_rf_bundle_to_cache

config = {"CACHE_TYPE": "SimpleCache", "CACHE_DEFAULT_TIMEOUT": 300}

logger = logging.getLogger(__name__)


def _warm_rf_cache_from_db() -> None:
    labels = [str(x).strip() for x in CACHE_MODEL_LABEL if x and str(x).strip()]
    if not labels:
        return
    owner = (os.environ.get("USER") or "").strip()
    sql = """
            SELECT DISTINCT ON (device_id, label, mode)
                device_id, label, model_path, mode
            FROM ai_fdd.trained_model
            WHERE label::text = ANY(%s)
            AND owner = %s
            AND device_id IS NOT NULL AND btrim(device_id) <> ''
            AND model_path IS NOT NULL AND btrim(model_path::text) <> ''
            ORDER BY device_id, label, mode, created_at DESC NULLS LAST
            """
    try:
        conn = connect_db(ENV_DB_CONFIG)
    except Exception as e:
        logger.warning("RF cache warmup: DB failed: %s", e)
        return
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute(sql, (labels, owner))
        for row in cur.fetchall():
            device_id = (row.get("device_id") or "").strip()
            label = str(row.get("label") or "").strip()
            path = (row.get("model_path") or "").strip()
            mode_raw = row.get("mode")
            device_mode = str(mode_raw).strip().lower() if mode_raw is not None else ConfigReader(Paths.MODE_CONFIG_FILE).get_device_mode()
            if device_mode not in ("cool", "heat", "idle"):
                device_mode = "idle"
            if not device_id or not label or not path:
                continue
            bid = f"{device_id}_{label}_{device_mode}"
            try:
                paths = Paths.initialize(device_id=device_id, model_label=label, device_mode=device_mode)
                bundle = load_rf_regressor_model(paths, MODEL_NAME, path)
                set_rf_bundle_to_cache(bid, bundle)
            except Exception as e:
                logger.warning("RF cache skip %s: %s", bid, e)
    finally:
        conn.close()


def create_app():
    """Create and configure the Flask app."""
    setup_logging()
    app = Flask(__name__)

    # checking allowed IPs
    ALLOWED_INTERNAL_IPS = os.environ.get("ALLOWED_INTERNAL_IPS", "20.96.235.197,20.96.234.242")

    @app.before_request
    def limit_remote_addr():
        # Allow requests from your authorized internal machine
        if request.remote_addr not in ALLOWED_INTERNAL_IPS.split(",") and request.remote_addr != "127.0.0.1":
            logger.warning(f"Unauthorized access attempt blocked from: {request.remote_addr}")
            # print what data is being sent
            print(request.data)
            abort(403)  # Forbidden

    app.config.from_mapping(config)
    cache.init_app(app)
    register_request_logging(app)
    try:
        _warm_rf_cache_from_db()
    except Exception as e:
        logger.warning("RF cache warmup failed: %s", e)
    CORS(app)
    app.register_blueprint(api_bp)

    @app.route("/")
    def index():
        return {"service": "pulse-ai-guard", "status": "ok", "api": "/api/data (POST) /api/test_api (POST)"}

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
