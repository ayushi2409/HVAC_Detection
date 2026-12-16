"""Export LLM responses for faults flagged as invalid/incorrect, for manual review of the LLM.

Given a starting telemetry_id, this pulls up to MAX_RECORDS ai_fdd.faults rows (quality_label =
'invalid' or is_correct = false) with telemetry_id >= start, ordered by telemetry_id ascending,
joins each to its latest logged LLM response (logs.llm_response_log - the "log.llm_response" table
referenced in the request maps to this table in the current schema), and writes the combined
feedback + response to a CSV. Valid/correct faults are never included. MAX_RECORDS is a hard cap,
not a CLI option, so a review batch never grows past 20 rows. This is a single-model review tool,
not an A/B comparison across models.

Usage:
    python scripts/export_flagged_llm_responses.py --start-telemetry-id 1000
    python scripts/export_flagged_llm_responses.py --start-telemetry-id 1000 --env production
    python scripts/export_flagged_llm_responses.py --start-telemetry-id 1000 --output review.csv
"""

import argparse
import csv
import logging
import sys
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Sequence

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from psycopg2.extras import RealDictCursor

from config.paths import Paths
from config.settings import ENV_DB_CONFIG, PROD_DB_CONFIG, DbConfig
from src.utils.db.connection import connect_db

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("export_flagged_llm_responses")

DB_CONFIGS: dict[str, DbConfig] = {"staging": ENV_DB_CONFIG, "production": PROD_DB_CONFIG}

MAX_RECORDS = 20
OUTPUT_DIR = Paths.BASE_DATA_DIR
OUTPUT_FILENAME_SUFFIX = "flagged_llm_responses.csv"

CSV_FIELDNAMES = [
    "telemetry_id",
    "device_id",
    "fault_id",
    "fault_created_at",
    "fault_type",
    "category",
    "severity",
    "confidence",
    "symptom",
    "possible_causes",
    "recommended_checks",
    "technical_explanation",
    "quality_label",
    "is_correct",
    "is_reviewed",
    "feedback",
    "llm_response",
    "llm_response_logged_at",
]

FETCH_FLAGGED_ROWS_QUERY = """
    SELECT
        f.telemetry_id, f.device_id, f.id AS fault_id, f.created_at AS fault_created_at,
        f.fault_type, f.category, f.severity, f.confidence, f.symptom,
        f.possible_causes, f.recommended_checks, f.technical_explanation,
        f.quality_label, f.is_correct, f.is_reviewed, f.feedback,
        r.llm_response, r.created_at AS llm_response_logged_at
    FROM ai_fdd.faults f
    JOIN LATERAL (
        SELECT l.llm_response, l.created_at
        FROM logs.llm_response_log l
        WHERE l.telemetry_id = f.telemetry_id
        ORDER BY l.id DESC
        LIMIT 1
    ) r ON true
    WHERE f.telemetry_id >= %s
      AND (f.quality_label = 'invalid' OR f.is_correct = false)
    ORDER BY f.telemetry_id ASC, f.id ASC
    LIMIT %s
"""


@dataclass(frozen=True)
class FlaggedFaultRow:
    telemetry_id: int
    device_id: str
    fault_id: int
    fault_created_at: datetime
    fault_type: str
    category: str | None
    severity: str | None
    confidence: str | None
    symptom: str | None
    possible_causes: list[str] | None
    recommended_checks: list[str] | None
    technical_explanation: str | None
    quality_label: str | None
    is_correct: bool | None
    is_reviewed: bool | None
    feedback: str | None
    llm_response: str
    llm_response_logged_at: datetime

    def to_csv_row(self) -> dict[str, str]:
        return {
            "telemetry_id": str(self.telemetry_id),
            "device_id": self.device_id or "",
            "fault_id": str(self.fault_id),
            "fault_created_at": self.fault_created_at.isoformat(),
            "fault_type": self.fault_type or "",
            "category": self.category or "",
            "severity": self.severity or "",
            "confidence": self.confidence or "",
            "symptom": self.symptom or "",
            "possible_causes": "; ".join(self.possible_causes) if self.possible_causes else "",
            "recommended_checks": "; ".join(self.recommended_checks) if self.recommended_checks else "",
            "technical_explanation": self.technical_explanation or "",
            "quality_label": self.quality_label or "",
            "is_correct": "" if self.is_correct is None else str(self.is_correct),
            "is_reviewed": "" if self.is_reviewed is None else str(self.is_reviewed),
            "feedback": self.feedback or "",
            "llm_response": self.llm_response,
            "llm_response_logged_at": self.llm_response_logged_at.isoformat(),
        }


class FlaggedLLMResponseExporter:
    """Pulls up to MAX_RECORDS invalid/incorrect faults from a starting telemetry_id and writes a CSV."""

    def __init__(self, db_config: DbConfig) -> None:
        self.db_config = db_config

    def run(self, start_telemetry_id: int, output_path: Path) -> int:
        rows = self.fetch_flagged_rows(start_telemetry_id)
        if not rows:
            logger.warning("No invalid/incorrect faults with a logged LLM response found at/after telemetry_id=%s.", start_telemetry_id)
            return 0

        self.write_csv(rows, output_path)
        return len(rows)

    def fetch_flagged_rows(self, start_telemetry_id: int) -> list[FlaggedFaultRow]:
        conn = connect_db(self.db_config)
        try:
            cursor = conn.cursor(cursor_factory=RealDictCursor)
            cursor.execute(FETCH_FLAGGED_ROWS_QUERY, (start_telemetry_id, MAX_RECORDS))
            return [FlaggedFaultRow(**row) for row in cursor.fetchall()]
        finally:
            conn.close()

    def write_csv(self, rows: Sequence[FlaggedFaultRow], output_path: Path) -> None:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with open(output_path, "w", newline="", encoding="utf-8") as csv_file:
            writer = csv.DictWriter(csv_file, fieldnames=CSV_FIELDNAMES)
            writer.writeheader()
            for row in rows:
                writer.writerow(row.to_csv_row())
        logger.info("Wrote %d row(s) to %s", len(rows), output_path)


def main() -> None:
    arg_parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    arg_parser.add_argument("--start-telemetry-id", type=int, required=True, help="Return the first 20 flagged records at/after this telemetry_id, ascending")
    arg_parser.add_argument("--env", choices=sorted(DB_CONFIGS), default="staging", help="Database to query (default: staging)")
    arg_parser.add_argument("--output", type=Path, help="Output CSV path (default: data/<timestamp>_flagged_llm_responses.csv)")
    args = arg_parser.parse_args()

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_path = args.output or (OUTPUT_DIR / f"{timestamp}_{OUTPUT_FILENAME_SUFFIX}")

    exporter = FlaggedLLMResponseExporter(DB_CONFIGS[args.env])
    exporter.run(args.start_telemetry_id, output_path)


if __name__ == "__main__":
    main()
