"""Shared fixtures and helpers for live tests against the REAL production
POST /api/data endpoint (src.api.routes.TelemetryReceiverAPI) - not
/api/test_api, which runs a separate, RF-only copy of the pipeline that never
reaches src.utils.rule_engine.RuleEngine's fallback path.

/api/data is asynchronous: it persists telemetry synchronously and returns
202 immediately, then validates + predicts on a background worker process/thread
(src.utils.background_tasks.telemetry_task_dispatcher.submit_task ->
src.api.telemetry_ingestion.validate_and_predict_telemetry_row ->
src.api.prediction_pipeline.PredictionPipeline.run). There is no
response field to assert prediction/fault outcomes on - every test here
POSTs, then polls the DB for what the background job actually did (see
wait_until / fetch_* helpers below).
"""

import copy
import json
import os
import time
from pathlib import Path

import pytest
import requests
from psycopg2.extras import RealDictCursor

from config.model_constants import MODEL_LABEL
from config.settings import ENV_DB_CONFIG
from src.utils.db.connection import connect_db

BASE_URL = "http://localhost:1993"
API_URL = f"{BASE_URL}/api/data"

DEVICE_ID = "P53181"  # must already exist in ai_fdd.allowed_devices / ai_fdd.devices
DEVICE_MODE = "cool"  # cool | heat | idle

# A device with NO row in ai_fdd.trained_model (any mode), so
# PredictionPipeline.run (src/api/prediction_pipeline.py) would fall through
# to run_rule_based_fallback_diagnosis instead of the RF path - though note
# that call site is currently commented out (pre-existing, not exercised by
# this test today). Point this at a real device in your environment that
# genuinely has no trained model - TestRuleEngineFallback's setup_method
# checks this and skips with a clear message if a model IS registered.
RULE_ENGINE_DEVICE_ID = DEVICE_ID

MODEL_REGISTRY_LABEL = MODEL_LABEL

POLL_TIMEOUT_SECONDS = 30
POLL_INTERVAL_SECONDS = 1

_CALL_COOL = DEVICE_MODE == "cool"
_CALL_HEAT = DEVICE_MODE == "heat"

_TEST_DATA = json.loads((Path(__file__).parent.parent / "config" / "test_data.json").read_text())


def base_payload(
    device_id=DEVICE_ID,
    call_cool=_CALL_COOL,
    call_heat=_CALL_HEAT,
    amps=10.56,
    watts=3060.0,
    telemetry_overrides=None,
    calc_overrides=None,
):
    """Same telemetry template every other script/test uses (config/test_data.json).

    telemetry_overrides merge into the top-level telemetry dict (e.g. "volts-1",
    "oadb-1"); calc_overrides merge into telemetry.calculatedValues (e.g.
    "timeInCooling", "SLCSatTemp-1"). calculatedValues wins on any key that
    also exists elsewhere in the payload - convert_telemetry_to_db_record
    (src/data_formatter.py) merges telemetry -> powerbiMeasures ->
    calculatedValues in that order, so calc_overrides is the reliable way to
    pin down a specific column's final value.
    """
    ts_ms = int(time.time() * 1000)
    telemetry = copy.deepcopy(_TEST_DATA["telemetry"])
    telemetry["ts"] = ts_ms
    telemetry["watts"] = watts
    telemetry["powerbiMeasures"]["totalAmps"] = amps
    telemetry["calculatedValues"]["callForCool"] = call_cool
    telemetry["calculatedValues"]["callForHeat"] = call_heat
    if telemetry_overrides:
        telemetry.update(telemetry_overrides)
    if calc_overrides:
        telemetry["calculatedValues"].update(calc_overrides)
    return [{"deviceId": device_id, "timestamp": ts_ms, "telemetry": telemetry}]


def post_telemetry(payload):
    """POSTs to the real /api/data endpoint. Returns (response, telemetry_ids).

    A 202 here only means the row was persisted - background validation/
    prediction/rule-evaluation hasn't run yet. Callers that need the OUTCOME
    must poll the DB (wait_until + one of the fetch_* helpers below).
    """
    resp = requests.post(API_URL, json=payload)
    try:
        body = resp.json()
    except ValueError:
        body = {}
    return resp, body.get("telemetry_ids", [])


def wait_until(predicate, timeout=POLL_TIMEOUT_SECONDS, interval=POLL_INTERVAL_SECONDS):
    """Polls predicate() until it returns a truthy value or timeout elapses,
    then returns whatever the last call returned (so a timed-out negative
    check still gets back the falsy result instead of None-by-convention).
    Needed because /api/data's background thread does all the real work after
    the HTTP response already came back.
    """
    deadline = time.monotonic() + timeout
    result = predicate()
    while not result and time.monotonic() < deadline:
        time.sleep(interval)
        result = predicate()
    return result


def fetch_telemetry_row(telemetry_id):
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute("SELECT * FROM ai_fdd.telemetry_data WHERE id = %s", (telemetry_id,))
        return cursor.fetchone()
    finally:
        conn.close()


def fetch_llm_response_log_row(telemetry_id):
    """Most direct signal that the async pipeline reached an LLM call for this
    row - logs.llm_response_log gets a row on every call, faulty or not,
    regardless of whether the RF model or the rule engine triggered it."""
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute(
            "SELECT id, telemetry_id, device_id, llm_response FROM logs.llm_response_log "
            "WHERE telemetry_id = %s ORDER BY id DESC LIMIT 1",
            (telemetry_id,),
        )
        return cursor.fetchone()
    finally:
        conn.close()


def device_has_any_trained_model(device_id, label=MODEL_REGISTRY_LABEL):
    """True if ai_fdd.trained_model has ANY row for this device+label+owner,
    mirroring RegisteredModelPredictor.find_registry_rows's
    (src/models/registered_model_predictor.py) final fallback ("any row for
    device+label"). If this is True for ANY mode, PredictionPipeline.run
    will use the RF path instead of falling through to the rule engine."""
    owner = (os.environ.get("USER") or "").strip()
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT 1 FROM ai_fdd.trained_model WHERE device_id = %s AND label = %s AND owner = %s LIMIT 1",
            (device_id, label, owner),
        )
        return cursor.fetchone() is not None
    finally:
        conn.close()


@pytest.fixture(scope="session", autouse=True)
def require_server():
    try:
        requests.get(BASE_URL, timeout=3)
    except Exception:
        pytest.skip("Flask server not running — start it first: flask run")
