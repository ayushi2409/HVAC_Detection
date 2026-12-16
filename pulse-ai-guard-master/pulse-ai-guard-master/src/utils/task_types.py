from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from pathlib import Path

from src.llm_model.types import KeyTelemetry


@dataclass(frozen=True)
class TelemetryReading:
    telemetry_id: int
    scoped_row: dict
    formatted_row: dict
    config_file: Path
    as_of: datetime


@dataclass(frozen=True)
class MergedTaskFields:
    symptoms: str | None
    recommendation_checks: tuple[str, ...]
    possible_cause: tuple[str, ...]
    technical_explanation: str | None
    key_telemetry: KeyTelemetry | None
    category: str | None
    fault_type: str | None


@dataclass(frozen=True)
class TaskDiagnosisRow:
    id: int
    device_id: str
    telemetry_id: int
    symptoms: str | None
    recommendation_checks: tuple[str, ...]
    possible_cause: tuple[str, ...]
    technical_explanation: str | None
    key_telemetry: KeyTelemetry | None
    created_at: datetime
    category: str | None
    fault_type: str | None
    note: str | None

    def to_payload(self) -> dict[str, object]:
        return {
            "id": self.id,
            "device_id": self.device_id,
            "telemetry_id": self.telemetry_id,
            "symptoms": self.symptoms,
            "recommendation_checks": list(self.recommendation_checks),
            "possible_cause": list(self.possible_cause),
            "technical_explanation": self.technical_explanation,
            "key_telemetry": self.key_telemetry,
            "created_at": self.created_at.isoformat(),
            "category": self.category,
            "fault_type": self.fault_type,
            "note": self.note,
        }
