"""Entry point helpers for regression model training and validation reports."""

from pathlib import Path
from typing import Any
import numpy as np
import pandas as pd
import shap
import logging
import dataclasses
import json
from src.analysis_csv import append_error_records_csv
from src.llm_model.gpt_service import GptService
from src.llm_model.sonet_service import SonetService
from src.llm_model.types import LLMDiagnosisResult
from src.utils.db import get_device_profile, insert_fault, insert_llm_response_log, insert_model_prediction
from src.utils.logger import Logger
from src.utils.types import DeviceProfile, RecentFault
from src.utils.telemetry_history import TelemetryHistory
from src.utils.fault_formatter import format_llm_faults, format_device_profile_for_display
from src.utils.circuit_detection import infer_number_of_circuits_from_dataframe
from src.utils.outlier_detector import RegressionPredictionBatch, detect_outlier_records

logger = logging.getLogger(__name__)
METADATA_KEYS_ORDERED = ["device_id", "event_id", "timestamp"]


def compute_shap_explanations(
    model: Any, feature_keys: list[str], outlier_records: list[dict[str, Any]], average_baseline: dict[str, float]
) -> list[str]:
    """
    Computes SHAP explanations and returns a formatted string for each record
    where feature impact is >= 1.0.
    """
    # 1. Prepare data and run SHAP
    X = np.array([[float(rec.get(k, 0.0)) for k in feature_keys] for rec in outlier_records])
    explainer = shap.TreeExplainer(model)
    shap_output = explainer.shap_values(X)
    raw_base = explainer.expected_value

    # 2. Handle Base Value (Check for multi-class vs regression)
    if isinstance(raw_base, (list, np.ndarray)):
        flat_base = np.array(raw_base).flatten()
        base_val = float(flat_base[1]) if len(flat_base) > 1 else float(flat_base[0])
    else:
        base_val = float(raw_base)

    # 3. Handle SHAP values (Check for multi-class vs regression)
    if isinstance(shap_output, list):
        # Taking index 1 assumes we are explaining the 'Positive' class in binary classification
        shap_values: np.ndarray = shap_output[1]
    else:
        shap_values = shap_output

    explanations: list[str] = []

    # 4. Iterate through each record
    for i, row_shap in enumerate(shap_values):
        current_raw_values = X[i]
        total_impact = sum(row_shap)
        final_pred = base_val + total_impact

        calculation_details: list[tuple] = []
        for j, name in enumerate(feature_keys):
            impact = row_shap[j]

            # --- REQUIREMENT: Contribution >= 1.0 ---
            # We use abs() to capture significant negative drivers as well.
            # If you only want positive drivers, use: if impact < 1.0:
            if abs(impact) < 1.0:
                continue

            raw_val = current_raw_values[j]
            avg_val = average_baseline.get(name, 0.0)
            delta = raw_val - avg_val

            # Calculate the pseudo-weight (contribution per unit of deviation)
            weight = impact / delta if abs(delta) > 1e-6 else 0.0

            calculation_details.append((name, weight, raw_val, avg_val, delta, impact))

        # Sort by the magnitude of the impact (highest impact first)
        calculation_details.sort(key=lambda x: abs(x[5]), reverse=True)

        # 5. Format the output string
        header = f"--- MODEL STARTING BASE VALUE: {base_val:.4f} ---\n"

        if not calculation_details:
            body = "• No features met the significance threshold (Impact >= 1.0)."
        else:
            body = "; \n".join(
                f"• {n}: {w:+.6f} * ({v:.2f} - {a:.2f}) = {imp:+.4f}" for n, w, v, a, d, imp in calculation_details
            )

        footer = f"\n--- FINAL PREDICTED SCORE: {final_pred:.4f} ---"
        explanations.append(header + body + footer)

    return explanations


def log_weights_and_equation(
    target_name: str,
    feature_keys: list[str],
    feature_importances: np.ndarray,
    log: Logger,
) -> None:
    """Log variable weights and relation equation for a regression target."""
    log.log(f"\n--- {target_name} Variable Weights ---")

    paired = sorted(
        zip(feature_keys, feature_importances),
        key=lambda x: x[1],
        reverse=True,
    )

    equation_terms: list[str] = []
    for name, weight in paired:
        log.log(f"{name:25s} : {weight:.6f}")
        if weight > 1e-12:
            equation_terms.append(f"({weight:.4e} * {name})")

    log.log(f"\n{target_name} Relation Equation:")
    log.log(f"{target_name} = {' + '.join(equation_terms)}")


def apply_in_memory_cooldown_filter(
    log: Logger,
    target_name: str,
    outlier_records: list[dict],
    residual_std: float,
) -> list[dict]:
    """Applies a 22-hour in-memory cooldown to outlier records, returning only records that are far enough apart in time."""
    """Applies a 22-hour in-memory cooldown to outlier records, returning only records that are far enough apart in time."""
    three_sigma_threshold = 3 * residual_std
    outlier_records.sort(key=lambda x: pd.to_datetime(x.get("timestamp", "1970-01-01")))
    cooldown = pd.Timedelta(hours=22)
    filtered_records: list[dict] = []
    last_logged_ts = None
    for rec in outlier_records:
        ts = pd.to_datetime(rec.get("timestamp", "1970-01-01"))
        if last_logged_ts is None or (ts - last_logged_ts) >= cooldown:
            filtered_records.append(rec)
            last_logged_ts = ts
    log.log(
        f"Records exceeding 3σ AND 15% relative error: {len(outlier_records)} (total), {len(filtered_records)} (after 22h cooldown)"
    )
    if not filtered_records:
        log.log(f"\n--- {target_name}: No records met both outlier criteria ---")
    return filtered_records


def build_llm_fault_rows(
    log: Logger,
    target_name: str,
    data: list[dict],
    outlier_records: list[dict],
    average_baseline: dict[str, float],
    shap_explanations: list[str],
    display_cols: list[str],
    three_sigma_threshold: float,
    model_id: int,
    config_file: str | Path,
) -> list[dict]:
    """Calls all 4 LLMs per outlier record, builds CSV rows, and inserts predictions and faults into the DB."""
    rows: list[dict] = []
    telemetry_history = TelemetryHistory(config_file)
    for i, rec in enumerate(outlier_records):
        past_telemetry_data: str = telemetry_history.get_past_thirty_minutes_data(rec)
        gpt_request = GptService()
        sonet_request = SonetService()
        device_profile: DeviceProfile = get_device_profile(rec["device_id"])
        device_df = pd.DataFrame([r for r in data if r.get("device_id") == rec["device_id"]])
        number_of_circuits = infer_number_of_circuits_from_dataframe(device_df)
        device_profile = dataclasses.replace(device_profile, number_of_circuits=number_of_circuits)
        most_recent_fault: RecentFault | None = None  # get_most_recent_fault(rec["device_id"])
        breakpoint()
        gpt_diagnosis: LLMDiagnosisResult = gpt_request.get_explanation(
            average_baseline, rec, device_profile, past_telemetry_data, most_recent_fault
        )
        insert_llm_response_log(
            telemetry_id=int(rec["id"]),
            device_id=rec["device_id"],
            llm_response=json.dumps(gpt_diagnosis.to_payload()),
            metadata=gpt_request.last_call_metadata,
            source="model",
            matched_rule_ids=[],
        )

        row = {k: rec.get(k) for k in display_cols}
        row["Predicted"] = rec["Predicted"]
        row["Residual"] = rec["abs_residual"]
        row["Error_%"] = f"{rec['error_pct']:.2f}%"
        row["3σ_Threshold"] = three_sigma_threshold
        if shap_explanations:
            row["SHAP_Explanation"] = shap_explanations[i]
        row["gpt_Explanation"] = format_llm_faults(gpt_diagnosis)
        row["Device_Profile"] = format_device_profile_for_display(device_profile)

        insert_model_prediction(
            telemetry_id=int(rec["id"]),
            predicted_value=float(rec["Predicted"]),
            actual_value=float(rec.get("Actual_Value", 0.0)),
            shap_explanation=shap_explanations[i] if shap_explanations else "",
            model_used=target_name,
            device_id=rec["device_id"],
            model_id=model_id,
        )

        faulty_faults = [fault for fault in gpt_diagnosis.faults if fault.is_faulty]
        if faulty_faults:
            rows.append(row)
            insert_fault(faulty_faults, rec["id"], rec["device_id"], source="model", matched_rule_ids=[])

    return rows


def save_outlier_records_to_csv(
    log: Logger,
    target_name: str,
    data_dir: Path,
    csv_columns: list[str],
    rows: list[dict],
) -> None:
    """Appends the outlier fault rows to a CSV file in the data directory."""
    if data_dir is not None:
        csv_path = data_dir / f"top_errors_{target_name}.csv"
        append_error_records_csv(csv_path, csv_columns, rows)
        log.log(f"Significant Outlier CSV saved to {csv_path}")


def process_outlier_predictions(
    log: Logger,
    target_name: str,
    data: list[dict],
    y_actual: np.ndarray,
    y_predicted: np.ndarray,
    residual_std: float,
    feature_keys: list[str],
    model,
    average_baseline: dict[str, float],
    report_variable_keys: list[str],
    model_id: int,
    config_file: str | Path,
) -> tuple[list[dict], list[str]]:
    """Detects outliers, applies cooldown, runs SHAP and LLM calls, inserts to DB. Returns rows and csv_columns."""
    three_sigma_threshold = 3 * residual_std

    prediction_batch = RegressionPredictionBatch(data, y_actual, y_predicted, residual_std)
    outlier_records = detect_outlier_records(log, target_name, prediction_batch)
    outlier_records = apply_in_memory_cooldown_filter(log, target_name, outlier_records, residual_std)
    if not outlier_records:
        return [], []

    shap_explanations: list[str] = []
    if model is not None:
        shap_explanations = compute_shap_explanations(model, feature_keys, outlier_records, average_baseline or {})

    report_cols = list(report_variable_keys or [])
    display_cols = (
        [k for k in METADATA_KEYS_ORDERED if k in outlier_records[0]]
        + list(feature_keys)
        + report_cols
        + ["Actual_Value"]
    )
    csv_columns = display_cols + ["Predicted", "Residual", "Error_%", "3σ_Threshold"]
    if shap_explanations:
        csv_columns.append("SHAP_Explanation")
    csv_columns += [
        "gpt_Explanation",
        "gemini_Explanation",
        "opus_Explanation",
        "deepseek_Explanation",
        "Device_Profile",
    ]

    rows = build_llm_fault_rows(
        log,
        target_name,
        data,
        outlier_records,
        average_baseline,
        shap_explanations,
        display_cols,
        three_sigma_threshold,
        model_id,
        config_file,
    )
    return rows, csv_columns


def log_outlier_predictions(
    log: Logger,
    target_name: str,
    data_dir: Path,
    rows: list[dict],
    csv_columns: list[str],
) -> None:
    """Saves outlier rows to CSV and logs completion."""
    save_outlier_records_to_csv(log, target_name, data_dir, csv_columns, rows)
    log.log(f"\n--- Logging Complete for {target_name} ---")


def process_and_log_outlier_predictions(
    log: Logger,
    target_name: str,
    data: list[dict],
    y_actual: np.ndarray,
    y_predicted: np.ndarray,
    residual_std: float,
    data_dir: Path,
    feature_keys: list[str],
    model,
    average_baseline: dict[str, float],
    report_variable_keys: list[str],
    model_id: int,
    config_file: str | Path,
) -> None:
    """Orchestrator: processes outlier predictions then logs them to CSV."""
    rows, csv_columns = process_outlier_predictions(
        log,
        target_name,
        data,
        y_actual,
        y_predicted,
        residual_std,
        feature_keys,
        model,
        average_baseline,
        report_variable_keys,
        model_id,
        config_file,
    )
    log_outlier_predictions(log, target_name, data_dir, rows, csv_columns)
