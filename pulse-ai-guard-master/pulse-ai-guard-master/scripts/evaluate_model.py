"""Replay logged fault-diagnosis inputs against a candidate model and diff against the saved explanation.

For every confirmed fault in ai_fdd.faults, this reads the EXACT user_prompt that was sent to the
LLM at prediction time (logged in logs.llm_response_log for that telemetry_id), parses it back into
the original (average_baseline, telemetry_data, device_profile, past_telemetry_data,
most_recent_fault) arguments (see build_user_content in src/llm_model/prompt.py), and replays those
same arguments through get_explanation(...) on the model chosen via --model. All of GlmService /
GptService / OpusService / SonetService / GeminiService / DeepSeekService share that exact
constructor + method signature (mirroring how training_reporter.py swaps models), so evaluating a
different model is just a different --model value - no code change needed.

Standalone by design: does not modify any of the production LLM service classes, and writes its
own SQL rather than touching src/utils/db.

Output is always written to Paths.BASE_DATA_DIR/<timestamp>_comparison_output.csv - the same base
data folder training_reporter.py writes under, minus its per-device/model_label subfolders.

Usage:
    python scripts/evaluate_model.py --model deepseek --limit 50
    python scripts/evaluate_model.py --model gemini --device-id P12345 --limit 20
    python scripts/evaluate_model.py --model opus --telemetry-ids 1023,1024,1030
"""

import argparse
import csv
import json
import logging
import sys
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Any, Sequence

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from psycopg2.extras import RealDictCursor

from config.paths import Paths
from config.settings import ENV_DB_CONFIG
from src.llm_model.deepseek_service import DeepSeekService
from src.llm_model.gemini_service import GeminiService
from src.llm_model.glm_service import GlmService
from src.llm_model.gpt_service import LLMRequest as GptService
from src.llm_model.llm_response_parser import LLMResponseParser
from src.llm_model.opus_service import OpusService
from src.llm_model.sonet_service import SonetService
from src.llm_model.types import LLMDiagnosisResult
from src.utils.db.connection import connect_db
from src.utils.types import DeviceProfile, RecentFault

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("evaluate_model")

# Same base data folder training_reporter.py writes under (Paths.DATA_DIR = BASE_DATA_DIR /
# device_scope / model_label) - this script saves directly in the base folder, no subfolders.
OUTPUT_DIR = Paths.BASE_DATA_DIR
OUTPUT_FILENAME_SUFFIX = "comparison_output.csv"

# Every entry here has the same no-arg constructor and the same
# get_explanation(average_baseline, telemetry_data, device_profile, past_telemetry_data,
# most_recent_fault) method - swap models by picking a different key, no code change needed.
MODEL_REGISTRY: dict[str, type] = {
    "deepseek": DeepSeekService,
    "gemini": GeminiService,
    "glm": GlmService,
    "gpt": GptService,
    "opus": OpusService,
    "sonet": SonetService,
}


@dataclass(frozen=True)
class LoggedLLMCall:
    telemetry_id: int
    device_id: str
    mode: str
    system_prompt: str
    user_prompt: str
    llm_response: str
    created_at: datetime


def get_confirmed_fault_telemetry_ids(
    device_id: str | None,
    telemetry_ids: Sequence[int] | None,
    limit: int | None,
) -> list[tuple[int, str, str | None]]:
    """Distinct (telemetry_id, device_id, feedback) for confirmed faults, most recent first.

    Grouped by telemetry_id: a multi-fault diagnosis inserts multiple rows (one primary plus
    sibling rows) for the same telemetry_id, and technician feedback can land on any one of them,
    so this aggregates across the whole group rather than filtering to a single row.
    """
    conditions: list[str] = []
    params: list[Any] = []
    if device_id:
        conditions.append("device_id = %s")
        params.append(device_id)
    if telemetry_ids:
        conditions.append("telemetry_id = ANY(%s)")
        params.append(list(telemetry_ids))
    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""
    query = f"SELECT telemetry_id, MIN(device_id) AS device_id, MAX(feedback) AS feedback FROM ai_fdd.faults {where_clause} GROUP BY telemetry_id ORDER BY MAX(id) DESC"
    if limit:
        query += " LIMIT %s"
        params.append(limit)

    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(query, params)
        return [(int(row[0]), str(row[1]), row[2]) for row in cursor.fetchall()]
    finally:
        conn.close()


def get_llm_response_log(telemetry_id: int, device_id: str) -> LoggedLLMCall | None:
    """Return the exact system/user prompt and prior model response logged for one telemetry_id."""
    query = """
        SELECT telemetry_id, device_id, mode, system_prompt, user_prompt, llm_response, created_at
        FROM logs.llm_response_log
        WHERE telemetry_id = %s AND device_id = %s
        ORDER BY id DESC
        LIMIT 1
    """
    conn = connect_db(ENV_DB_CONFIG)
    try:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute(query, (telemetry_id, device_id))
        row = cursor.fetchone()
        if not row:
            return None
        created_at = row["created_at"]
        if not isinstance(created_at, datetime):
            created_at = datetime.fromisoformat(str(created_at))
        return LoggedLLMCall(
            telemetry_id=int(row["telemetry_id"]),
            device_id=str(row["device_id"]),
            mode=str(row["mode"] or ""),
            system_prompt=str(row["system_prompt"] or ""),
            user_prompt=str(row["user_prompt"] or ""),
            llm_response=str(row["llm_response"] or ""),
            created_at=created_at,
        )
    finally:
        conn.close()


# Section markers match build_user_content's fixed layout in src/llm_model/prompt.py - each
# (name, marker) pair locates where that section's content starts; content runs until the next
# marker (or end of string for the last one).
_SECTION_MARKERS = [
    ("instructions", "Technician device instructions (high-priority):\n"),
    ("telemetry", "\n\nTelemetry row (JSON):\n"),
    ("device_profile", "\n\nDevice profile (JSON):\n"),
    ("averages", "\n\n15-day averages (JSON):\n"),
    ("past_data", "\n\nPast 30 minutes data (CSV):\n"),
    ("most_recent_fault", "\n\nMost recent fault (JSON):\n"),
]

NO_PRIOR_FAULT_SENTINEL = '"(no prior fault on record for this device)"'


def _split_user_prompt_sections(user_prompt: str) -> dict[str, str]:
    """Split a logged user_prompt back into the named sections build_user_content rendered it from."""
    positions = []
    for name, marker in _SECTION_MARKERS:
        idx = user_prompt.find(marker)
        if idx == -1:
            raise ValueError(f"user_prompt missing expected section marker: {marker!r}")
        positions.append((name, idx, idx + len(marker)))

    sections: dict[str, str] = {}
    for i, (name, _, content_start) in enumerate(positions):
        content_end = positions[i + 1][1] if i + 1 < len(positions) else len(user_prompt)
        sections[name] = user_prompt[content_start:content_end]
    return sections


def rebuild_llm_inputs(
    user_prompt: str,
) -> tuple[dict[str, float], dict[str, Any], DeviceProfile, str, RecentFault | None]:
    """Reconstruct the exact (average_baseline, telemetry_data, device_profile, past_telemetry_data,
    most_recent_fault) arguments that were originally passed to get_explanation(...) for this prompt,
    so any service in MODEL_REGISTRY can be replayed against them.
    """
    sections = _split_user_prompt_sections(user_prompt)
    telemetry_data = json.loads(sections["telemetry"])
    device_profile = DeviceProfile(**json.loads(sections["device_profile"]))
    average_baseline = json.loads(sections["averages"])
    past_telemetry_data = sections["past_data"]

    most_recent_raw = sections["most_recent_fault"].strip()
    if most_recent_raw == NO_PRIOR_FAULT_SENTINEL:
        most_recent_fault = None
    else:
        payload = json.loads(most_recent_raw)
        most_recent_fault = RecentFault(
            llm_response=json.dumps(payload["llm_response"]),
            created_at=datetime.fromisoformat(payload["created_at"]),
            feedback=payload.get("feedback") or "",
        )
    return average_baseline, telemetry_data, device_profile, past_telemetry_data, most_recent_fault


def _flatten_diagnosis(diagnosis: LLMDiagnosisResult, prefix: str) -> dict[str, str]:
    faults = diagnosis.faults
    return {
        f"{prefix}_fault_types": " || ".join(f.fault_type for f in faults),
        f"{prefix}_fault_categories": " || ".join(f.fault_category or "" for f in faults),
        f"{prefix}_severities": " || ".join(f.severity or "" for f in faults),
        f"{prefix}_confidences": " || ".join(f.confidence or "" for f in faults),
        f"{prefix}_symptom_summaries": " || ".join(f.symptom_summary or "" for f in faults),
        f"{prefix}_possible_causes": " || ".join("; ".join(f.possible_causes or []) for f in faults),
        f"{prefix}_recommended_checks": " || ".join("; ".join(f.recommended_checks or []) for f in faults),
        f"{prefix}_technical_explanations": " || ".join(f.technical_explanation for f in faults),
    }


def evaluate(
    model_name: str,
    device_id: str | None,
    telemetry_ids: Sequence[int] | None,
    limit: int | None,
    output_path: Path,
) -> None:
    pairs = get_confirmed_fault_telemetry_ids(device_id, telemetry_ids, limit)
    if not pairs:
        logger.warning("No confirmed faults found for the given filters.")
        return

    parser = LLMResponseParser()
    service = MODEL_REGISTRY[model_name]()
    rows: list[dict[str, Any]] = []

    for telemetry_id, dev_id, feedback in pairs:
        logged = get_llm_response_log(telemetry_id, dev_id)
        if logged is None:
            logger.warning("No logged LLM prompt for telemetry_id=%s device_id=%s; skipping", telemetry_id, dev_id)
            continue

        try:
            old_diagnosis = parser.parse_payload(json.loads(logged.llm_response))
        except (json.JSONDecodeError, TypeError) as e:
            logger.warning("Could not parse saved diagnosis for telemetry_id=%s: %s", telemetry_id, e)
            continue

        try:
            average_baseline, telemetry_data, device_profile, past_telemetry_data, most_recent_fault = rebuild_llm_inputs(logged.user_prompt)
        except (ValueError, KeyError, TypeError) as e:
            logger.warning("Could not reconstruct inputs from logged prompt for telemetry_id=%s: %s", telemetry_id, e)
            continue

        try:
            new_diagnosis = service.get_explanation(average_baseline, telemetry_data, device_profile, past_telemetry_data, most_recent_fault)
        except Exception as e:
            logger.error("%s call failed for telemetry_id=%s: %s", model_name, telemetry_id, e)
            continue

        row: dict[str, Any] = {
            "telemetry_id": telemetry_id,
            "device_id": dev_id,
            "mode": logged.mode,
            "logged_at": logged.created_at.isoformat(),
            "telemetry_data": json.dumps(telemetry_data, sort_keys=True),
            "feedback": feedback or "",
        }
        row.update(_flatten_diagnosis(old_diagnosis, "old"))
        row.update(_flatten_diagnosis(new_diagnosis, model_name))
        rows.append(row)
        logger.info("Evaluated telemetry_id=%s device_id=%s", telemetry_id, dev_id)

    if not rows:
        logger.warning("Nothing to write - no rows produced.")
        return

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    logger.info("Wrote %d row(s) to %s", len(rows), output_path)


def main() -> None:
    arg_parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    arg_parser.add_argument("--model", choices=sorted(MODEL_REGISTRY), default="deepseek", help="Candidate model to evaluate (default: deepseek)")
    arg_parser.add_argument("--device-id", help="Restrict to one device_id")
    arg_parser.add_argument("--telemetry-ids", help="Comma-separated telemetry_id list to evaluate explicitly")
    arg_parser.add_argument("--limit", type=int, default=50, help="Max number of confirmed faults to evaluate (default: 50)")
    args = arg_parser.parse_args()

    telemetry_ids = None
    if args.telemetry_ids:
        telemetry_ids = [int(x.strip()) for x in args.telemetry_ids.split(",") if x.strip()]

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_path = OUTPUT_DIR / f"{timestamp}_{OUTPUT_FILENAME_SUFFIX}"
    evaluate(args.model, args.device_id, telemetry_ids, args.limit, output_path)


if __name__ == "__main__":
    main()
