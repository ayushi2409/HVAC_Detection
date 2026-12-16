"""End-to-end tests against the REAL production POST /api/data endpoint.

/api/data is asynchronous (see tests/conftest.py's module docstring): it
persists telemetry synchronously and returns 202 immediately, then validates
and predicts on a background thread. There is no synchronous response field
to assert prediction/fault outcomes on, so every test here POSTs, then polls
the DB for what the background job actually did.
"""

import pytest
import requests

from psycopg2.extras import RealDictCursor

from config.settings import ENV_DB_CONFIG
from src.utils.db.connection import connect_db
from src.utils.db.faults_db import get_latest_fault_by_device_id
from tests.conftest import (
    API_URL,
    DEVICE_ID,
    RULE_ENGINE_DEVICE_ID,
    base_payload,
    device_has_any_trained_model,
    fetch_llm_response_log_row,
    fetch_telemetry_row,
    post_telemetry,
    wait_until,
)


class TestTelemetryIngestion:
    """Basic contract of the /api/data endpoint itself - the part that runs
    synchronously, before any background validation/prediction happens."""

    def test_valid_payload_is_accepted_and_persisted(self, require_server):
        resp, telemetry_ids = post_telemetry(base_payload())
        assert resp.status_code == 202, f"Expected 202, got {resp.status_code}: {resp.text}"
        assert telemetry_ids and telemetry_ids[0] is not None, "No telemetry_id returned - insert likely failed"

        row = wait_until(lambda: fetch_telemetry_row(telemetry_ids[0]))
        assert row is not None, "Telemetry row never appeared in ai_fdd.telemetry_data"
        assert row["device_id"] == DEVICE_ID

    def test_wrong_content_type_rejected(self, require_server):
        resp = requests.post(API_URL, data=b'[{"deviceId":"x"}]', headers={"Content-Type": "text/plain"})
        assert resp.status_code == 400
        assert "error" in resp.json()

    def test_empty_body_rejected(self, require_server):
        resp = requests.post(API_URL, json=[])
        assert resp.status_code == 400
        assert "error" in resp.json()


class TestCacheValidation:
    """Independent of which HTTP endpoint the telemetry flow uses - exercises
    the joblib model bundle cache directly."""

    def test_cache_roundtrip(self):
        try:
            from src.app import create_app
            from src.utils.model_io import get_rf_bundle_from_cache, set_rf_bundle_to_cache
        except ImportError as e:
            pytest.skip(f"Cannot import app modules: {e}")

        app = create_app()
        test_key = "TEST_DEVICE_cache_workflow_test"
        bundle = {
            "models_by_target": {},
            "target_keys": ["spc_1"],
            "feature_keys": ["feat_a", "feat_b"],
            "alert_threshold": 0.48,
        }

        with app.app_context():
            set_rf_bundle_to_cache(test_key, bundle)
            result = get_rf_bundle_from_cache(test_key)
            assert result is not None, "Cache miss immediately after set"
            for key in ("models_by_target", "target_keys", "feature_keys", "alert_threshold"):
                assert key in result, f"Cached bundle missing key: {key}"
            assert result["alert_threshold"] == 0.48

            set_rf_bundle_to_cache(test_key, {**bundle, "alert_threshold": 0.99})
            refreshed = get_rf_bundle_from_cache(test_key)
            assert refreshed is not None
            assert refreshed["alert_threshold"] == 0.99, "Cache did not reflect updated value"

            assert get_rf_bundle_from_cache("__nonexistent__") is None, "Expected None for unknown cache key"


class TestRuleEngineFallback:
    """Exercises src.utils.rule_engine.RuleEngine via the real pipeline - only
    reachable when RULE_ENGINE_DEVICE_ID has no registered RF model (see
    PredictionPipeline.run's `if not registry_rows` branch,
    src/api/prediction_pipeline.py).

    NOTE (pre-existing, not introduced by any recent refactor): that branch's
    call to run_rule_based_fallback_diagnosis is currently commented out, so
    this path is not actually reachable via the real pipeline right now -
    this class's premise is currently stale.
    """

    def setup_method(self):
        if device_has_any_trained_model(RULE_ENGINE_DEVICE_ID):
            pytest.skip(
                f"{RULE_ENGINE_DEVICE_ID} has a registered RF model - the RF path will "
                "run instead of the rule engine. Point RULE_ENGINE_DEVICE_ID (tests/"
                "conftest.py) at a device with no ai_fdd.trained_model row."
            )

    def test_evaporator_freeze_risk_triggers_llm_diagnosis(self, require_server):
        """U-A1 Evaporator Freeze Risk: time_in_cooling > 15 AND slcsat_temp_1 < 30.
        Both are set via calculatedValues (timeInCooling, SLCSatTemp-1), which
        always wins the raw-key merge in convert_telemetry_to_db_record
        (telemetry -> powerbiMeasures -> calculatedValues, later key wins)."""
        payload = base_payload(
            device_id=RULE_ENGINE_DEVICE_ID,
            call_cool=True,
            call_heat=False,
            calc_overrides={"timeInCooling": 25, "timeInHeating": 0, "SLCSatTemp-1": 20},
        )
        resp, telemetry_ids = post_telemetry(payload)
        assert resp.status_code == 202
        telemetry_id = telemetry_ids[0]
        assert telemetry_id is not None

        log_row = wait_until(lambda: fetch_llm_response_log_row(telemetry_id))
        assert log_row is not None, (
            "No logs.llm_response_log row appeared - either no rule matched (double-check "
            "RULE_ENGINE_DEVICE_ID/MODE and that ai_fdd.devices has a row for this device_id) "
            "or the LLM call failed silently (check the Flask server logs)."
        )
        assert log_row["llm_response"], "LLM response logged but empty"

    def test_healthy_idle_telemetry_produces_no_llm_call(self, require_server):
        """Baseline: idle, no active call, refrigerant temps nowhere near any
        threshold - no idle-mode rule should match, so
        run_rule_based_fallback_diagnosis should stop at 'no rules matched'
        and never reach the LLM.

        Deliberately drops volts-1/-2/-3 from the payload: Low/High Supply
        Voltage also require condenser_voltage (from ai_fdd.devices, not
        controllable here) to match a specific class, and the template's
        default volts-1 (287.99) may or may not trip that class's threshold -
        dropping the key makes those two rules unresolvable/unsatisfied
        regardless of what this device's real condenser_voltage is.
        """
        payload = base_payload(
            device_id=RULE_ENGINE_DEVICE_ID,
            call_cool=False,
            call_heat=False,
            calc_overrides={"SLCSatTemp-1": 70, "SLCSuperHeat-1": 10},
        )
        telemetry = payload[0]["telemetry"]
        for key in ("volts-1", "volts-2", "volts-3"):
            telemetry.pop(key, None)

        resp, telemetry_ids = post_telemetry(payload)
        assert resp.status_code == 202
        telemetry_id = telemetry_ids[0]
        assert telemetry_id is not None

        log_row = wait_until(lambda: fetch_llm_response_log_row(telemetry_id), timeout=15)
        assert log_row is None, f"Expected no LLM call for healthy telemetry, but got: {log_row}"


class TestRfModelPath:
    """Confirms the OTHER branch of PredictionPipeline.run - only reachable
    when DEVICE_ID already has a registered RF model."""

    def setup_method(self):
        if not device_has_any_trained_model(DEVICE_ID):
            pytest.skip(f"{DEVICE_ID} has no registered RF model - nothing for the RF path to run.")

    def test_prediction_runs_and_is_logged(self, require_server):
        fault_before = get_latest_fault_by_device_id(DEVICE_ID)
        fault_id_before = fault_before.id if fault_before else None

        resp, telemetry_ids = post_telemetry(base_payload())
        assert resp.status_code == 202
        telemetry_id = telemetry_ids[0]
        assert telemetry_id is not None

        prediction_row = wait_until(lambda: _fetch_model_prediction_row(telemetry_id))
        assert prediction_row is not None, "No logs.model_prediction row appeared - RF prediction did not run"

        fault_after = get_latest_fault_by_device_id(DEVICE_ID)
        if fault_after is not None and (fault_id_before is None or fault_after.id != fault_id_before):
            fault_row = _fetch_latest_fault_detail(DEVICE_ID)
            assert fault_row is not None, "No LLM response found in ai_fdd.faults"
            assert fault_row["technical_explanation"].strip(), "LLM response empty — technical_explanation is blank"
            assert fault_row["fault_type"] and fault_row["fault_type"].strip(), "fault_type not stored"


def _fetch_model_prediction_row(telemetry_id):
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute(
            "SELECT id FROM logs.model_prediction WHERE telemetry_id = %s ORDER BY id DESC LIMIT 1",
            (telemetry_id,),
        )
        return cursor.fetchone()
    finally:
        conn.close()


def _fetch_latest_fault_detail(device_id):
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute(
            "SELECT technical_explanation, fault_type FROM ai_fdd.faults "
            "WHERE device_id = %s ORDER BY id DESC LIMIT 1",
            (device_id,),
        )
        return cursor.fetchone()
    finally:
        conn.close()
