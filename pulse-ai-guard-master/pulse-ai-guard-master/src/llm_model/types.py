from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Literal

KeyTelemetryValue = float | int | str | bool | None
KeyTelemetry = dict[str, KeyTelemetryValue]

FaultSeverity = Literal["Advisory", "Watch", "Warning", "Critical"]
FaultConfidence = Literal["Low", "Medium", "High", "Very High"]


@dataclass(frozen=True)
class ChatResult:
    content: str
    total_tokens: int


@dataclass(frozen=True)
class LLMCallMetadata:
    """Request/response bookkeeping for one LLM call, used for DB logging."""

    mode: str = ""
    system_prompt: str = ""
    user_prompt: str = ""
    raw_response: str = ""
    input_tokens: int = 0
    output_tokens: int = 0
    cache_read_input_tokens: int = 0
    cache_creation_input_tokens: int = 0
    total_tokens: int = 0
    latency_ms: int = 0

    @classmethod
    def from_anthropic(
        cls,
        mode: str,
        system_prompt: str,
        user_prompt: str,
        raw_response: str,
        response: Any,
        latency_ms: int,
    ) -> "LLMCallMetadata":
        usage = getattr(response, "usage", None)
        input_tokens = int(getattr(usage, "input_tokens", 0) or 0)
        output_tokens = int(getattr(usage, "output_tokens", 0) or 0)
        cache_read = int(getattr(usage, "cache_read_input_tokens", 0) or 0)
        cache_creation = int(getattr(usage, "cache_creation_input_tokens", 0) or 0)
        return cls(
            mode=mode,
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            raw_response=raw_response,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            cache_read_input_tokens=cache_read,
            cache_creation_input_tokens=cache_creation,
            total_tokens=input_tokens + output_tokens + cache_read + cache_creation,
            latency_ms=latency_ms,
        )

    @classmethod
    def from_openai(
        cls,
        mode: str,
        system_prompt: str,
        user_prompt: str,
        raw_response: str,
        response: Any,
        latency_ms: int,
    ) -> "LLMCallMetadata":
        usage = getattr(response, "usage", None)
        input_tokens = int(getattr(usage, "prompt_tokens", 0) or 0)
        output_tokens = int(getattr(usage, "completion_tokens", 0) or 0)
        total_tokens = int(getattr(usage, "total_tokens", 0) or 0)
        details = getattr(usage, "prompt_tokens_details", None)
        cache_read = int(getattr(details, "cached_tokens", 0) or 0) if details is not None else 0
        return cls(
            mode=mode,
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            raw_response=raw_response,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            cache_read_input_tokens=cache_read,
            cache_creation_input_tokens=0,
            total_tokens=total_tokens,
            latency_ms=latency_ms,
        )


@dataclass(frozen=True)
class LLMExplanation:
    """One fault object from the v2 LLM schema (prompt.py)."""

    fault_type: str
    is_faulty: bool
    parent_id: int
    technical_explanation: str
    fault_category: str | None = None
    severity: FaultSeverity | str | None = None
    confidence: FaultConfidence | str | None = None
    symptom_summary: str | None = None
    possible_causes: tuple[str, ...] | None = None
    recommended_checks: tuple[str, ...] | None = None
    key_telemetry: KeyTelemetry | None = None

    @property
    def explanation(self) -> str:
        """Backward-compatible alias for the v1 `explanation` field."""
        return self.technical_explanation


@dataclass(frozen=True)
class LLMDiagnosisResult:
    """One LLM response per telemetry row, matching the strict JSON schema in prompt.py."""

    faults: list[LLMExplanation]

    @property
    def is_faulty(self) -> bool:
        return any(f.is_faulty for f in self.faults)

    def to_payload(self) -> dict[str, Any]:
        """Serialize to the v2 LLM output shape: {"faults": [...]}."""
        return {
            "faults": [_fault_to_dict(fault) for fault in self.faults],
        }


def _fault_to_dict(fault: LLMExplanation) -> dict[str, Any]:
    return {
        "fault_category": fault.fault_category,
        "fault_type": fault.fault_type,
        "severity": fault.severity,
        "confidence": fault.confidence,
        "is_faulty": fault.is_faulty,
        "symptom_summary": fault.symptom_summary,
        "possible_causes": list(fault.possible_causes) if fault.possible_causes else None,
        "recommended_checks": list(fault.recommended_checks) if fault.recommended_checks else None,
        "technical_explanation": fault.technical_explanation,
        "key_telemetry": fault.key_telemetry,
    }
