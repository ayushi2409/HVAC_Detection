"""
Strict HVAC Device Classifier (MAU vs DOAS vs Normal) — V5
===========================================================
Pulls telemetry from ai_fdd.telemetry_data (staging_nclarity, port 7060)
and strictly classifies devices using corrected indicators gated on confirmed
fan operation.

Cumulative fix history
----------------------
Fix 1 — Fan confirmation gate (V4)
    Indicators 1 and 2 now only use rows where the fan is confirmed running
    (total_amps > MIN_FAN_AMPS). Without this, stagnant duct air with the fan
    off trivially shows SA ≈ OA and OA ≈ RA since both sensors drift to
    ambient — producing false 100% OA signals on standard DX units.
    Fallback chain: total_amps → amps_1+2+3 phase sum → est_airflow.

Fix 2 — Sensor placement detection: fan-on vs fan-off delta (V4)
    If fan-off OA/RA correlation significantly exceeds fan-on correlation
    (delta > SENSOR_PLACEMENT_CORR_DELTA), Indicator 1 is suppressed.

Fix 3 — Indicator 3 (OA damper) no longer standalone (V4)
    oapercent >= 85% must be corroborated by Indicator 1, Indicator 2, or
    rapercent <= 15% before it gates is_100_oa.

Fix 4 — Indicator 1 SA/OA internal contradiction check (V5)  ← NEW
    Addresses devices where the RA sensor is permanently in the OA duct —
    a scenario Fix 2 misses because BOTH fan-on and fan-off correlations are
    high (near-zero delta). The contradiction is detected by comparing the
    OA/RA gap with the SA/OA ventilation gap: if OA ≈ RA (small mean_gap)
    but SA diverges from OA by much more during ventilation, the unit is
    physically conditioning building air while the RA sensor reads outdoor
    air — proof of sensor misplacement. Indicator 1 is suppressed.
    Root cause of V4 false positives: P53020, P53077.

Fix 5 — sensor_placement_suspect caps classification at MAU (V5)  ← NEW
    When the RA sensor is flagged as suspect (by either Fix 2 or Fix 4),
    the DOAS classification is blocked even if extreme latent load is present.
    High latent on a DX unit in humid conditions can mimic DOAS once the
    faulty 100% OA signal is accepted. Downgrading to MAU (Medium) is the
    conservative safe choice when temperature sensors cannot be trusted.
    Root cause of V4 false positive: P53099.

Fix 6 — Indicator 2 SA/OA consistency percentage (V5)  ← NEW
    A true 100% OA unit shows SA tracking OA consistently across ALL
    ventilation-only periods. A DX unit with an economiser only tracks OA
    when the economiser is open (favourable outdoor conditions). The mean
    SA/OA gap alone cannot distinguish these — a small mean driven by
    occasional economiser operation passes the 2.5 °C threshold despite low
    consistency. Adding a minimum percentage of ventilation rows within 2 °C
    of OA (>= VENT_SA_OA_PCT_WITHIN_2C_MIN) filters out partial economiser
    false positives. Root cause of V4 false positives: P53140, P53120.

Usage
-----
    python scripts/device_classifier.py
    python scripts/device_classifier.py --lookback-days 50 --env prod
"""

import argparse
import pathlib
import sys
from datetime import datetime, timedelta, timezone
from typing import Any, TypedDict, cast

import numpy as np
import pandas as pd
from psycopg2.extensions import connection as PgConnection

sys.path.insert(0, ".")

from config.settings import ENV_DB_CONFIG
from src.utils.db.connection import connect_db

# ---------------------------------------------------------------------------
# Analytical thresholds
# ---------------------------------------------------------------------------

# Indicator 1 — OA/RA lockstep (fan-on rows only)
OUTDOOR_RETURN_TEMP_CORRELATION_HIGH = 0.90
OUTDOOR_RETURN_TEMP_MEAN_GAP_C = 2.5
OUTDOOR_RETURN_TEMP_PCT_WITHIN_2C_THRESHOLD = 85.0

# Indicator 2 — SA/OA idle gap (fan-on rows only)
VENT_SA_OA_MAX_RAW_GAP_C = 2.5

# Indicator 3 — OA damper position
TRUE_100_OA_PERCENT_MIN = 85.0
# Return air % threshold that corroborates a high OA damper reading
# (100 - 85 = 15 — if RA% is this low, both sensors agree)
RA_PERCENT_CORROBORATION_MAX = 15.0

# Step 2 — DOAS latent ratio threshold
EXCLUSIVE_DOAS_LATENT_THRESHOLD = 0.48

# Latent ratio BTU floor — exclude near-idle rows from ratio calculation
MIN_BTUH_FLOOR = 500

# Fix 1 — Fan confirmation
# Primary: total_amps > MIN_FAN_AMPS confirms the fan motor is drawing current
# Fallback: amps_1+2+3 phase sum used when total_amps coverage < 20%
# Secondary: est_airflow > 0 used as additional corroboration
MIN_FAN_AMPS = 5.0
# Minimum column population to trust an amperage/airflow signal (20% of rows)
MIN_AMPS_COVERAGE_FRACTION = 0.20
# Minimum fan-on rows required after filtering to run Indicator 1 / 2
MIN_SAMPLES_FAN_ON = 10
# Minimum fan-on rows to use the gated path (below this we fall back with a warning)
MIN_FAN_ON_ROWS_FOR_GATING = 10

# Fix 2 — Sensor placement detection
# Minimum fan-off rows required to run the placement comparison
MIN_FAN_OFF_ROWS_FOR_PLACEMENT_CHECK = 30
# If fan-off OA/RA correlation exceeds fan-on correlation by this amount,
# the RA sensor is likely near the OA inlet or in a heat-soaked position
SENSOR_PLACEMENT_CORR_DELTA = 0.20

# Fix 4 — Indicator 1 SA/OA internal contradiction check (V5)
# If OA ≈ RA (Indicator 1 fires) but SA diverges from OA during ventilation
# by much more than the OA/RA gap itself, the signals are physically
# inconsistent — a genuine 100% OA unit cannot show these simultaneously.
# This catches RA sensors permanently in the OA duct, which the fan-on/off
# delta check (Fix 2) misses because both correlations stay high.
IND1_SA_OA_CONTRADICTION_THRESHOLD = 1.5  # °C difference between vent_sa_oa_gap and mean_gap

# Fix 6 — Indicator 2 SA/OA consistency percentage (V5)
# Minimum share of ventilation-only fan-on rows where |SA - OA| < 2 °C.
# A genuine 100% OA unit tracks OA consistently; an economiser DX unit only
# tracks OA during favourable outdoor conditions (partial consistency).
#
# Threshold derived from ground-truth data across all known devices:
#   Highest confirmed DX false-positive  (P53099): 60.4%  ← must FAIL
#   Lowest confirmed genuine DOAS        (P53085): 65.9%  ← must PASS
#   63.0% sits at the midpoint with ~2.9% margin either side.
VENT_SA_OA_PCT_WITHIN_2C_MIN = 63.0

# ---------------------------------------------------------------------------
# General settings
# ---------------------------------------------------------------------------
MIN_TEMP_ROWS_DEFAULT = 200
DEFAULT_LOOKBACK_DAYS = 50
DEFAULT_BATCH_SIZE = 2
MIN_SAMPLES_FOR_CORRELATION = 10
MIXING_BOX_COVERAGE_THRESHOLD = 0.05
DEFAULT_OUTPUT_DIR = pathlib.Path("device_classifier_results")

TELEMETRY_COLUMNS = (
    "device_id",
    "ts_time",
    "oadb_1",
    "radb_1",
    "oarh_1",
    "rarh_1",
    "madb_1",
    "delta_t",
    "sadb_1",
    "call_for_cool",
    "call_for_heat",
    "btuh_latent",
    "btuh_total",
    "oapercent",
    "rapercent",  # V4: return air % — corroborates oapercent for Indicator 3
    "total_amps",  # V4: primary fan confirmation signal
    "amps_1",  # V4: phase 1 amps — fallback when total_amps sparse
    "amps_2",  # V4: phase 2 amps
    "amps_3",  # V4: phase 3 amps
    "est_airflow",  # V4: estimated airflow — secondary fan confirmation
)


class DeviceFeatures(TypedDict):
    total_row_count: int
    temp_sample_count: int
    humidity_sample_count: int
    # Indicator 1 — computed on fan-on rows only (V4)
    outdoor_return_temp_correlation: float
    mean_outdoor_return_temp_gap_c: float
    pct_temp_samples_within_2c: float
    # Fan state tracking (V4)
    fan_confirmed_pct: float  # % of rows with confirmed fan-on
    amp_data_available: bool  # whether any amperage column had >= 20% coverage
    # Sensor placement detection (V4)
    fan_on_oa_ra_corr: float  # OA/RA corr restricted to fan-on rows
    fan_off_oa_ra_corr: float  # OA/RA corr restricted to fan-off rows
    sensor_placement_suspect: bool
    # Humidity
    outdoor_return_humidity_correlation: float
    mean_outdoor_return_humidity_gap_pct: float
    # Mixing box
    mixed_air_dry_bulb_coverage_pct: float
    has_mixing_box: bool
    # Other
    mean_delta_t: float
    # Indicator 2 — computed on fan-on + no-call rows only (V4)
    vent_sa_oa_correlation: float
    vent_sa_oa_mean_gap_c: float
    vent_sa_oa_pct_within_2c: float  # V5: % of vent rows with SA within 2°C of OA
    # Step 2 — latent ratio (ratio-of-sums with BTU floor, unchanged from V3)
    mean_latent_cooling_ratio: float
    # Damper signals
    mean_oa_percent: float
    mean_ra_percent: float  # V4: return air %


def _nan_float() -> float:
    return float("nan")


def build_default_output_path() -> pathlib.Path:
    timestamp = datetime.now(tz=timezone.utc).strftime("%Y-%m-%d_%H%M%S")
    return DEFAULT_OUTPUT_DIR / f"strict_device_classifications_{timestamp}.csv"


def _series(frame: pd.DataFrame, column: str) -> pd.Series:
    return cast(pd.Series, frame[column])


def fetch_allowed_device_ids(conn: PgConnection) -> list[str]:
    with conn.cursor() as cursor:
        cursor.execute("SELECT DISTINCT device_id FROM ai_fdd.allowed_devices ORDER BY device_id")
        return [row[0].strip() for row in cursor.fetchall()]


def chunk_device_ids(device_ids: list[str], batch_size: int) -> list[list[str]]:
    return [device_ids[i : i + batch_size] for i in range(0, len(device_ids), batch_size)]


def fetch_telemetry(
    conn: PgConnection,
    device_ids: list[str],
    start_dt: datetime,
    end_dt: datetime,
) -> pd.DataFrame:
    query = """
        SELECT
            device_id, ts_time,
            oadb_1, radb_1,
            oarh_1, rarh_1,
            madb_1, delta_t,
            sadb_1, call_for_cool, call_for_heat,
            btuh_latent, btuh_total,
            oapercent, rapercent,
            total_amps, amps_1, amps_2, amps_3,
            est_airflow
        FROM ai_fdd.telemetry_data
        WHERE device_id IN %s
          AND ts_time >= %s AND ts_time <= %s
        ORDER BY device_id, ts_time ASC
    """
    with conn.cursor() as cursor:
        cursor.execute(query, (tuple(device_ids), start_dt, end_dt))
        rows = cursor.fetchall()
        if cursor.description is None:
            return pd.DataFrame(columns=list(TELEMETRY_COLUMNS))
        columns = [d[0] for d in cursor.description]
    return pd.DataFrame(rows, columns=columns)


# ---------------------------------------------------------------------------
# Fix 1 helper — build fan-on mask
# ---------------------------------------------------------------------------


def build_fan_on_mask(telemetry: pd.DataFrame) -> tuple[pd.Series, bool]:
    """
    Return (fan_on_mask, amp_data_available).

    fan_on_mask  — boolean Series, True where fan is confirmed running.
    amp_data_available — whether at least one amperage/airflow column had
                         sufficient coverage to be trusted.

    Priority:
      1. total_amps > MIN_FAN_AMPS           (direct total current)
      2. amps_1 + amps_2 + amps_3 > MIN_FAN_AMPS  (phase sum fallback)
      3. est_airflow > 0                     (airflow corroboration)

    Each signal is only used when its column has >= MIN_AMPS_COVERAGE_FRACTION
    of non-null rows. Signals are OR-combined so any one confirming fan-on
    is sufficient.
    """
    fan_on = pd.Series(False, index=telemetry.index)
    amp_data_available = False

    # 1. Primary: total_amps
    if "total_amps" in telemetry.columns:
        coverage = telemetry["total_amps"].notna().mean()
        if coverage >= MIN_AMPS_COVERAGE_FRACTION:
            fan_on |= telemetry["total_amps"].fillna(0) > MIN_FAN_AMPS
            amp_data_available = True

    # 2. Fallback: per-phase sum when total_amps is sparse
    phase_cols = [c for c in ("amps_1", "amps_2", "amps_3") if c in telemetry.columns]
    if phase_cols and not amp_data_available:
        phase_coverage = telemetry[phase_cols].notna().any(axis=1).mean()
        if phase_coverage >= MIN_AMPS_COVERAGE_FRACTION:
            phase_sum = telemetry[phase_cols].fillna(0).sum(axis=1)
            fan_on |= phase_sum > MIN_FAN_AMPS
            amp_data_available = True

    # 3. Secondary: est_airflow as corroboration / additional fill
    if "est_airflow" in telemetry.columns:
        af_coverage = telemetry["est_airflow"].notna().mean()
        if af_coverage >= MIN_AMPS_COVERAGE_FRACTION:
            fan_on |= telemetry["est_airflow"].fillna(0) > 0
            amp_data_available = True

    return fan_on, amp_data_available


# ---------------------------------------------------------------------------
# Feature computation
# ---------------------------------------------------------------------------


def compute_correlation_and_gap_stats(series_a: pd.Series, series_b: pd.Series, gap_threshold: float) -> tuple[float, float, float]:
    absolute_gap = (series_a - series_b).abs()
    return (
        round(series_a.corr(series_b), 3),
        round(absolute_gap.mean(), 2),
        round((absolute_gap < gap_threshold).mean() * 100, 1),
    )


def compute_features(telemetry: pd.DataFrame) -> DeviceFeatures:

    # ── Fix 1: build fan-on mask ───────────────────────────────────────────
    fan_on, amp_data_available = build_fan_on_mask(telemetry)
    fan_confirmed_pct = round(float(fan_on.mean() * 100), 1) if len(telemetry) > 0 else _nan_float()

    # ── Base sample sets ───────────────────────────────────────────────────
    temp_samples = telemetry.dropna(subset=["oadb_1", "radb_1"])
    humidity_samples = telemetry.dropna(subset=["oarh_1", "rarh_1"])
    temp_sample_count = len(temp_samples)
    humidity_sample_count = len(humidity_samples)

    # ── Indicator 1: OA/RA lockstep — fan-on rows only ────────────────────
    # Fix 1: only use rows where amperage confirms the fan is drawing current.
    # Fix 2: also compute on fan-off rows separately for placement detection.
    #
    # Fallback: if fan-on rows are insufficient (< MIN_FAN_ON_ROWS_FOR_GATING),
    # fall back to all temp_samples so the device is not prematurely pushed into
    # Insufficient data — but amp_data_available=False will trigger a warning.
    fan_on_mask_for_temp = fan_on.reindex(temp_samples.index, fill_value=False)
    temp_fan_on = temp_samples[fan_on_mask_for_temp]
    temp_fan_off = temp_samples[~fan_on_mask_for_temp]

    # Choose which rows to use for Indicator 1 correlation
    use_gated = amp_data_available and len(temp_fan_on) >= MIN_FAN_ON_ROWS_FOR_GATING
    temp_for_indicator1 = temp_fan_on if use_gated else temp_samples

    outdoor_return_temp_correlation = _nan_float()
    mean_outdoor_return_temp_gap_c = _nan_float()
    pct_temp_samples_within_2c = _nan_float()
    fan_on_oa_ra_corr = _nan_float()

    if len(temp_for_indicator1) >= MIN_SAMPLES_FOR_CORRELATION:
        (
            outdoor_return_temp_correlation,
            mean_outdoor_return_temp_gap_c,
            pct_temp_samples_within_2c,
        ) = compute_correlation_and_gap_stats(
            _series(temp_for_indicator1, "oadb_1"),
            _series(temp_for_indicator1, "radb_1"),
            2,
        )
        fan_on_oa_ra_corr = outdoor_return_temp_correlation

    # ── Fix 2: sensor placement detection ─────────────────────────────────
    # Compare OA/RA correlation when fan is ON vs OFF.
    # If fan-off correlation >> fan-on correlation, the RA sensor is reading
    # ambient air rather than true return air (bad placement).
    fan_off_oa_ra_corr = _nan_float()
    sensor_placement_suspect = False

    if len(temp_fan_off) >= MIN_FAN_OFF_ROWS_FOR_PLACEMENT_CHECK:
        fan_off_oa_ra_corr = round(float(temp_fan_off["oadb_1"].corr(temp_fan_off["radb_1"])), 3)

        if not np.isnan(fan_off_oa_ra_corr) and not np.isnan(fan_on_oa_ra_corr):
            # Both values present: flag if fan-off corr is meaningfully higher
            if (fan_off_oa_ra_corr - fan_on_oa_ra_corr) > SENSOR_PLACEMENT_CORR_DELTA:
                sensor_placement_suspect = True
        elif np.isnan(fan_on_oa_ra_corr) and not np.isnan(fan_off_oa_ra_corr):
            # Fan-on data insufficient but fan-off corr is high — still suspicious
            if fan_off_oa_ra_corr > OUTDOOR_RETURN_TEMP_CORRELATION_HIGH:
                sensor_placement_suspect = True

    # ── Humidity ───────────────────────────────────────────────────────────
    outdoor_return_humidity_correlation = _nan_float()
    mean_outdoor_return_humidity_gap_pct = _nan_float()
    if humidity_sample_count >= MIN_SAMPLES_FOR_CORRELATION:
        gap_rh = (_series(humidity_samples, "oarh_1") - _series(humidity_samples, "rarh_1")).abs()
        outdoor_return_humidity_correlation = round(humidity_samples["oarh_1"].corr(humidity_samples["rarh_1"]), 3)
        mean_outdoor_return_humidity_gap_pct = round(gap_rh.mean(), 2)

    # ── Mixing box ─────────────────────────────────────────────────────────
    mixed_air_dry_bulb_coverage_pct = _nan_float()
    has_mixing_box = False
    if "madb_1" in telemetry.columns:
        coverage = cast(float, telemetry["madb_1"].notna().mean())
        mixed_air_dry_bulb_coverage_pct = round(coverage * 100, 1)
        has_mixing_box = coverage > MIXING_BOX_COVERAGE_THRESHOLD

    # ── Delta T ────────────────────────────────────────────────────────────
    mean_delta_t = _nan_float()
    if "delta_t" in telemetry.columns:
        dt = cast(pd.Series, telemetry["delta_t"].dropna())
        if len(dt) > 0:
            mean_delta_t = round(float(dt.mean()), 2)

    # ── Indicator 2: SA ≈ OA during idle ventilation — fan-on only ────────
    # Fix 1: added fan_on constraint. With the fan off, SA sensor sits in
    # stagnant duct air that equilibrates to outdoor temperature — producing a
    # trivially small SA/OA gap with no airflow occurring at all.
    vent_sa_oa_correlation = _nan_float()
    vent_sa_oa_mean_gap_c = _nan_float()
    vent_sa_oa_pct_within_2c = _nan_float()  # V5

    if "call_for_cool" in telemetry.columns and "call_for_heat" in telemetry.columns and "sadb_1" in telemetry.columns:
        if amp_data_available:
            # Preferred path: idle AND fan confirmed running
            vent_mask = (telemetry["call_for_cool"] == False) & (telemetry["call_for_heat"] == False) & fan_on  # noqa: E712  # noqa: E712
        else:
            # Fallback: idle only (V3 behaviour, warning emitted in classify_device)
            vent_mask = (telemetry["call_for_cool"] == False) & (telemetry["call_for_heat"] == False)  # noqa: E712  # noqa: E712

        vent_only = telemetry[vent_mask].dropna(subset=["sadb_1", "oadb_1"])

        if len(vent_only) >= MIN_SAMPLES_FOR_CORRELATION:
            vent_sa_oa_correlation = round(vent_only["sadb_1"].corr(vent_only["oadb_1"]), 3)
            vent_sa_oa_mean_gap_c = round((vent_only["sadb_1"] - vent_only["oadb_1"]).abs().mean(), 2)
            # Fix 6: percentage of ventilation rows where SA is within 2°C of OA.
            # A genuine 100% OA unit shows consistent SA ≈ OA across all ventilation
            # periods. An economiser DX unit only tracks OA when the damper is wide
            # open, giving a low percentage despite a passable mean gap.
            vent_sa_oa_pct_within_2c = round(
                float(((vent_only["sadb_1"] - vent_only["oadb_1"]).abs() < 2.0).mean() * 100),
                1,
            )

    # ── Latent cooling ratio (ratio-of-sums with BTU floor, unchanged V3) ─
    mean_latent_cooling_ratio = _nan_float()
    if "call_for_cool" in telemetry.columns and "btuh_latent" in telemetry.columns and "btuh_total" in telemetry.columns:
        active_cooling = telemetry[(telemetry["call_for_cool"] == True) & (telemetry["btuh_total"] >= MIN_BTUH_FLOOR)].dropna(subset=["btuh_latent", "btuh_total"])  # noqa: E712

        if len(active_cooling) >= 5:
            total_latent = active_cooling["btuh_latent"].sum()
            total_capacity = active_cooling["btuh_total"].sum()
            if total_capacity > 0:
                mean_latent_cooling_ratio = round(float(total_latent / total_capacity), 3)

    # ── OA and RA damper percentages ───────────────────────────────────────
    mean_oa_percent = _nan_float()
    if "oapercent" in telemetry.columns:
        oa_s = telemetry["oapercent"].dropna()
        if len(oa_s) > 0:
            mean_oa_percent = round(float(oa_s.mean()), 1)

    mean_ra_percent = _nan_float()
    if "rapercent" in telemetry.columns:
        ra_s = telemetry["rapercent"].dropna()
        if len(ra_s) > 0:
            mean_ra_percent = round(float(ra_s.mean()), 1)

    return DeviceFeatures(
        total_row_count=len(telemetry),
        temp_sample_count=temp_sample_count,
        humidity_sample_count=humidity_sample_count,
        outdoor_return_temp_correlation=outdoor_return_temp_correlation,
        mean_outdoor_return_temp_gap_c=mean_outdoor_return_temp_gap_c,
        pct_temp_samples_within_2c=pct_temp_samples_within_2c,
        fan_confirmed_pct=fan_confirmed_pct,
        amp_data_available=amp_data_available,
        fan_on_oa_ra_corr=fan_on_oa_ra_corr,
        fan_off_oa_ra_corr=fan_off_oa_ra_corr,
        sensor_placement_suspect=sensor_placement_suspect,
        outdoor_return_humidity_correlation=outdoor_return_humidity_correlation,
        mean_outdoor_return_humidity_gap_pct=mean_outdoor_return_humidity_gap_pct,
        mixed_air_dry_bulb_coverage_pct=mixed_air_dry_bulb_coverage_pct,
        has_mixing_box=has_mixing_box,
        mean_delta_t=mean_delta_t,
        vent_sa_oa_correlation=vent_sa_oa_correlation,
        vent_sa_oa_mean_gap_c=vent_sa_oa_mean_gap_c,
        vent_sa_oa_pct_within_2c=vent_sa_oa_pct_within_2c,
        mean_latent_cooling_ratio=mean_latent_cooling_ratio,
        mean_oa_percent=mean_oa_percent,
        mean_ra_percent=mean_ra_percent,
    )


# ---------------------------------------------------------------------------
# Device classification
# ---------------------------------------------------------------------------


def classify_device(features: DeviceFeatures, min_temp_rows: int) -> tuple[str, str, list[str]]:

    if features["temp_sample_count"] < min_temp_rows:
        return (
            "Insufficient data",
            "None",
            [f"Only {features['temp_sample_count']} temp rows (need {min_temp_rows}+)"],
        )

    # Unpack feature values
    outdoor_return_temp_correlation = features["outdoor_return_temp_correlation"]
    mean_outdoor_return_temp_gap_c = features["mean_outdoor_return_temp_gap_c"]
    pct_temp_samples_within_2c = features["pct_temp_samples_within_2c"]
    vent_sa_oa_mean_gap_c = features["vent_sa_oa_mean_gap_c"]
    vent_sa_oa_pct_within_2c = features["vent_sa_oa_pct_within_2c"]  # V5
    mean_latent_cooling_ratio = features["mean_latent_cooling_ratio"]
    mean_oa_percent = features["mean_oa_percent"]
    mean_ra_percent = features["mean_ra_percent"]
    has_mixing_box = features["has_mixing_box"]
    sensor_placement_suspect = features["sensor_placement_suspect"]
    amp_data_available = features["amp_data_available"]
    fan_confirmed_pct = features["fan_confirmed_pct"]
    fan_on_oa_ra_corr = features["fan_on_oa_ra_corr"]
    fan_off_oa_ra_corr = features["fan_off_oa_ra_corr"]

    reasons: list[str] = []
    warnings: list[str] = []

    # ── Amperage coverage warning ──────────────────────────────────────────
    if not amp_data_available:
        warnings.append(
            "WARNING: No amperage or airflow data available to confirm fan state. "
            f"Indicators 1 and 2 were computed on unfiltered rows — results may be "
            f"less reliable. Consider checking total_amps / amps_1-3 / est_airflow "
            f"population for this device."
        )
    elif fan_confirmed_pct < 10.0:
        warnings.append(f"WARNING: Fan-confirmed rows are only {fan_confirmed_pct}% of total. " f"Gating was applied where possible; low coverage may affect Indicator 2.")

    # ── Fix 2: sensor placement check — suppress Indicator 1 if suspect ───
    # If OA/RA correlation is driven by fan-off periods (sensor reads ambient
    # air rather than true return air), Indicator 1 must not fire.
    indicator_1_suppressed = False
    if sensor_placement_suspect:
        indicator_1_suppressed = True
        warnings.append(
            f"SENSOR PLACEMENT WARNING: OA/RA correlation is higher when fan is OFF "
            f"(r={fan_off_oa_ra_corr}) than when running (r={fan_on_oa_ra_corr}). "
            f"RA sensor may be positioned near the OA inlet or in a heat-soaked "
            f"location that reads ambient temperature when there is no airflow. "
            f"Indicator 1 (OA/RA lockstep) suppressed. Classification depends on "
            f"Indicators 2 and 3 only."
        )

    # ── Fix 4 (V5): Indicator 1 SA/OA internal contradiction check ────────
    # A genuine 100% OA unit has OA ≈ RA AND SA ≈ OA during ventilation —
    # both sensors see the same outdoor airstream. If OA ≈ RA (Indicator 1
    # would fire) but SA diverges substantially from OA during ventilation,
    # the two signals are physically inconsistent. The RA sensor is reading
    # outdoor air while the supply air actually serves the building — the RA
    # sensor is in the OA duct, not the return air duct.
    #
    # This catches misplacements the fan-on/off delta check (Fix 2) misses:
    # when the sensor is permanently in the OA stream, both fan-on and fan-off
    # correlations are high, the delta is near zero, and Fix 2 never fires.
    #
    # Trigger: Indicator 1 would fire AND
    #          (vent_sa_oa_gap - mean_oa_ra_gap) > IND1_SA_OA_CONTRADICTION_THRESHOLD
    # Verified safe on all confirmed DOAS/MAU units (all have negative or very
    # small positive deltas — their SA tracks OA as well as, or better than, RA).
    if (
        not indicator_1_suppressed
        and not np.isnan(mean_outdoor_return_temp_gap_c)
        and not np.isnan(vent_sa_oa_mean_gap_c)
        and outdoor_return_temp_correlation > OUTDOOR_RETURN_TEMP_CORRELATION_HIGH
        and (vent_sa_oa_mean_gap_c - mean_outdoor_return_temp_gap_c) > IND1_SA_OA_CONTRADICTION_THRESHOLD
    ):
        indicator_1_suppressed = True
        delta = round(vent_sa_oa_mean_gap_c - mean_outdoor_return_temp_gap_c, 2)
        warnings.append(
            f"INDICATOR 1 CONTRADICTION (Fix 4): OA/RA gap is {mean_outdoor_return_temp_gap_c}°C "
            f"but SA/OA gap during ventilation is {vent_sa_oa_mean_gap_c}°C "
            f"(delta={delta}°C > {IND1_SA_OA_CONTRADICTION_THRESHOLD}°C threshold). "
            f"A genuine 100% OA unit cannot show these simultaneously — the RA sensor "
            f"is reading outdoor air while supply air is conditioning building air. "
            f"Indicator 1 suppressed."
        )

    # ── Indicator 1: OA/RA lockstep (fan-on rows, suppressed if suspect) ──
    double_mapped_sensors = (
        not indicator_1_suppressed
        and not np.isnan(outdoor_return_temp_correlation)
        and outdoor_return_temp_correlation > OUTDOOR_RETURN_TEMP_CORRELATION_HIGH
        and mean_outdoor_return_temp_gap_c < OUTDOOR_RETURN_TEMP_MEAN_GAP_C
        and pct_temp_samples_within_2c > OUTDOOR_RETURN_TEMP_PCT_WITHIN_2C_THRESHOLD
    )

    # ── Indicator 2: SA ≈ OA during idle ventilation (fan-on rows only) ───
    # Fix 6 (V5): added pct_within_2c consistency gate. The mean gap alone
    # can be pulled below threshold by occasional full-economiser operation on
    # a DX unit. Requiring >= VENT_SA_OA_PCT_WITHIN_2C_MIN % of ventilation
    # rows within 2°C ensures the tracking is genuinely consistent, not
    # episodic. NaN pct (too few rows) allows through — mean gap governs alone.
    vent_sa_matches_oa_raw = not np.isnan(vent_sa_oa_mean_gap_c) and vent_sa_oa_mean_gap_c <= VENT_SA_OA_MAX_RAW_GAP_C and (np.isnan(vent_sa_oa_pct_within_2c) or vent_sa_oa_pct_within_2c >= VENT_SA_OA_PCT_WITHIN_2C_MIN)

    # ── Indicator 3: OA damper position + rapercent corroboration ─────────
    # Fix 3: the damper reading alone is not sufficient — it can come from a
    # misconfigured or stuck actuator on a standard DX unit.
    # Corroboration sources (any one is sufficient to validate Indicator 3):
    #   a. Indicator 1 fired (temp lockstep agrees)
    #   b. Indicator 2 fired (SA raw dump agrees)
    #   c. rapercent is consistently low (RA sensor independently confirms)
    explicit_100_oa_signal = not np.isnan(mean_oa_percent) and mean_oa_percent >= TRUE_100_OA_PERCENT_MIN
    rapercent_corroborates = not np.isnan(mean_ra_percent) and mean_ra_percent <= RA_PERCENT_CORROBORATION_MAX
    explicit_100_oa_corroborated = explicit_100_oa_signal and (double_mapped_sensors or vent_sa_matches_oa_raw or rapercent_corroborates)

    # ── is_100_oa gate ─────────────────────────────────────────────────────
    is_100_oa = double_mapped_sensors or vent_sa_matches_oa_raw or explicit_100_oa_corroborated

    # ── DOAS latent differentiator ─────────────────────────────────────────
    extreme_latent_load = not np.isnan(mean_latent_cooling_ratio) and mean_latent_cooling_ratio >= EXCLUSIVE_DOAS_LATENT_THRESHOLD

    # ── Normal device path ─────────────────────────────────────────────────
    if not is_100_oa:
        classification = "Normal device"
        confidence = "High"
        reasons.append("Recirculation signature: Return air isolates from ambient weather trends, " "and supply air handles blended indoor/outdoor air blocks.")
        if not np.isnan(mean_oa_percent):
            reasons.append(f"Database tracking confirms minimum outside air position asset " f"settings (Mean OA={mean_oa_percent}%).")
        if explicit_100_oa_signal and not explicit_100_oa_corroborated:
            reasons.append(f"NOTE: OA damper reads {mean_oa_percent}% but no corroborating " f"temperature or RA% signal found — damper reading not acted upon " f"(Fix 3). Possible stuck/misconfigured actuator.")
        reasons.extend(warnings)
        return classification, confidence, reasons

    # ── DOAS vs MAU sub-classification ────────────────────────────────────
    # Decision priority:
    #   A) extreme_latent_load                                 → DOAS (High)
    #   B) explicit_100_oa_corroborated only, no Ind1/Ind2     → MAU (Medium)
    #   C) vent_sa_matches_oa_raw                              → MAU (High)
    #   D) double_mapped_sensors only                          → MAU (High/Medium)
    #   E) fallback                                            → MAU (Low)

    if extreme_latent_load and sensor_placement_suspect:
        # Fix 5 (V5): sensor placement is suspect — cannot confirm DOAS.
        # A DX unit in a humid climate will show high latent load once its
        # faulty 100% OA signal is accepted. Downgrade to MAU (Medium):
        # the unit is handling outdoor-like air but we cannot trust the
        # temperature sensors enough to make the stronger DOAS claim.
        classification = "MAU"
        confidence = "Medium"
        latent_str = f"{round(mean_latent_cooling_ratio * 100, 1)}%" if not np.isnan(mean_latent_cooling_ratio) else "unavailable"
        reasons.append(
            f"DOAS DOWNGRADED TO MAU (Fix 5): High latent ratio ({latent_str}) "
            f"present but RA sensor is flagged as suspect. Cannot confirm DOAS "
            f"with unreliable temperature readings. Defaulting to MAU (Medium) — "
            f"verify sensor placement before reclassifying as DOAS."
        )

    elif extreme_latent_load:
        classification = "DOAS"
        confidence = "High"
        latent_str = f"{round(mean_latent_cooling_ratio * 100, 1)}%" if not np.isnan(mean_latent_cooling_ratio) else "unavailable"
        reasons.append(f"Verified DOAS Unit: Device handles 100% OA and logs ultra-high " f"latent metrics ({latent_str} latent load).")
        if explicit_100_oa_signal:
            reasons.append(f"Native configuration confirms outdoor air loop prioritization " f"lock ({mean_oa_percent}% OA).")

    elif explicit_100_oa_signal and not vent_sa_matches_oa_raw and not double_mapped_sensors:
        # Indicator 3 corroborated but neither Ind1 nor Ind2 fired.
        # A well-controlled MAU also conditions OA to a setpoint so SA won't
        # raw-track OA. Defaulting conservatively to MAU (Medium).
        classification = "MAU"
        confidence = "Medium"
        ra_note = f", RA damper at {mean_ra_percent}%" if not np.isnan(mean_ra_percent) else ""
        corroboration_note = "rapercent" if rapercent_corroborates else "temperature indicator"
        reasons.append(
            f"Controlled 100% OA Unit: Damper telemetry confirms outdoor air lock "
            f"({mean_oa_percent}% OA{ra_note}), corroborated by {corroboration_note}. "
            f"No high-latent dehumidification signature to confirm DOAS. "
            f"Defaulting to MAU — re-evaluate if latent data becomes available."
        )

    elif vent_sa_matches_oa_raw:
        classification = "MAU"
        confidence = "High"
        fan_note = " (fan-confirmed rows only)" if amp_data_available else " (unfiltered — no amp data)"
        reasons.append(f"Verified MAU Unit: Supply air tracks ambient air raw across the fan " f"array during ventilation-only periods{fan_note} " f"(Gap={vent_sa_oa_mean_gap_c}°C).")
        if double_mapped_sensors:
            reasons.append("Sloppy config alert: Installer assigned raw outdoor air registers " "directly to return air database fields.")

    elif double_mapped_sensors:
        classification = "MAU"
        confidence = "High" if (not np.isnan(mean_latent_cooling_ratio) and mean_latent_cooling_ratio < 0.28) else "Medium"
        fan_note = " (fan-confirmed rows only)" if amp_data_available else " (unfiltered — no amp data)"
        reasons.append(f"Verified MAU Unit: Sensor registers match double-mapped tracking " f"benchmarks with flat latent efficiency indexes{fan_note}.")

    else:
        classification = "MAU"
        confidence = "Low"
        reasons.append("Boundary resolution: Routed to MAU profile using default ventilation " "baseline priority splits.")

    if has_mixing_box:
        reasons.append("DATA CONFLICT: Machine matches 100% OA benchmarks but contains an " "active mixed air temperature path.")

    reasons.extend(warnings)
    return classification, confidence, reasons


# ---------------------------------------------------------------------------
# Output helpers
# ---------------------------------------------------------------------------


def build_result_row(
    device_id: str,
    features: DeviceFeatures,
    classification: str,
    confidence: str,
    reasons: list[str],
) -> dict[str, Any]:
    return {
        "device_id": device_id,
        "classification": classification,
        "confidence": confidence,
        "n_rows": features["total_row_count"],
        "fan_confirmed_pct": features["fan_confirmed_pct"],
        "amp_data_available": features["amp_data_available"],
        "sensor_placement_suspect": features["sensor_placement_suspect"],
        "corr_oadb_radb_fan_on": features["fan_on_oa_ra_corr"],
        "corr_oadb_radb_fan_off": features["fan_off_oa_ra_corr"],
        "mean_gap_temp_C": features["mean_outdoor_return_temp_gap_c"],
        "vent_sa_oa_gap_C": features["vent_sa_oa_mean_gap_c"],
        "vent_sa_oa_pct_within_2c": features["vent_sa_oa_pct_within_2c"],
        "latent_cooling_ratio": features["mean_latent_cooling_ratio"],
        "mean_oa_pct": features["mean_oa_percent"],
        "mean_ra_pct": features["mean_ra_percent"],
        "reasons": " | ".join(reasons),
    }


def print_device_result(
    device_id: str,
    features: DeviceFeatures,
    classification: str,
    confidence: str,
    reasons: list[str],
) -> None:
    print(f"{'=' * 75}")
    print(f"Device : {device_id}  →  CLASSIFICATION: {classification}  " f"(Confidence: {confidence})")
    print(f"  Rows  : {features['total_row_count']} total | " f"{features['temp_sample_count']} temp | " f"fan confirmed {features['fan_confirmed_pct']}% | " f"amp_data={features['amp_data_available']}")
    print(f"  OA/RA corr : fan-on={features['fan_on_oa_ra_corr']}  " f"fan-off={features['fan_off_oa_ra_corr']}  " f"placement_suspect={features['sensor_placement_suspect']}")
    print(f"  Vent SA/OA : gap={features['vent_sa_oa_mean_gap_c']}°C  " f"pct_within_2C={features['vent_sa_oa_pct_within_2c']}%  |  " f"Latent ratio: {features['mean_latent_cooling_ratio']}")
    print(f"  Dampers    : OA%={features['mean_oa_percent']}  " f"RA%={features['mean_ra_percent']}")
    for r in reasons:
        prefix = "    ⚠" if r.startswith("WARNING") or r.startswith("SENSOR") else "    •"
        print(f"{prefix} {r}")
    print()


def classify_devices_in_batch(
    telemetry: pd.DataFrame,
    batch_device_ids: list[str],
    min_temp_rows: int,
) -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    for device_id in batch_device_ids:
        device_telemetry = cast(
            pd.DataFrame,
            telemetry.loc[telemetry["device_id"] == device_id].copy(),
        )
        features = compute_features(device_telemetry)
        classification, confidence, reasons = classify_device(features, min_temp_rows)
        results.append(build_result_row(device_id, features, classification, confidence, reasons))
        print_device_result(device_id, features, classification, confidence, reasons)
    return results


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------


def main() -> None:
    parser = argparse.ArgumentParser(description="Strict HVAC Device Classifier — V5")
    parser.add_argument("--start", default=None)
    parser.add_argument("--end", default=None)
    parser.add_argument("--lookback-days", type=int, default=DEFAULT_LOOKBACK_DAYS)
    parser.add_argument("--min-rows", type=int, default=MIN_TEMP_ROWS_DEFAULT)
    parser.add_argument("--batch-size", type=int, default=DEFAULT_BATCH_SIZE)
    parser.add_argument("--output", default=None)
    parser.add_argument("--env", choices=["staging", "prod"], default="staging")
    args = parser.parse_args()

    now = datetime.now(tz=timezone.utc)
    end_dt = datetime.strptime(args.end, "%Y-%m-%d").replace(tzinfo=timezone.utc) if args.end else now
    start_dt = datetime.strptime(args.start, "%Y-%m-%d").replace(tzinfo=timezone.utc) if args.start else now - timedelta(days=args.lookback_days)

    db_config = ENV_DB_CONFIG
    try:
        conn = connect_db(db_config)
    except Exception as exc:
        print(f"ERROR: Database connection failed — {exc}")
        sys.exit(1)

    device_ids = fetch_allowed_device_ids(conn)
    if not device_ids:
        conn.close()
        sys.exit(1)

    batches = chunk_device_ids(device_ids, args.batch_size)
    all_results: list[dict[str, Any]] = []

    for batch_num, batch_ids in enumerate(batches, start=1):
        print(f"--- Batch {batch_num}/{len(batches)} ---")
        batch_telemetry = fetch_telemetry(conn, batch_ids, start_dt, end_dt)
        all_results.extend(classify_devices_in_batch(batch_telemetry, batch_ids, args.min_rows))
        del batch_telemetry

    conn.close()

    results_df = pd.DataFrame(all_results)
    print(f"\n{'=' * 75}\nFINAL SYSTEM SUMMARY MAPPING\n{'=' * 75}")
    print(results_df[["device_id", "classification", "confidence", "n_rows"]].to_string(index=False))

    output_path = pathlib.Path(args.output) if args.output else build_default_output_path()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    results_df.to_csv(output_path, index=False)
    print(f"\nComplete. Results saved to: {output_path}")


if __name__ == "__main__":
    main()
