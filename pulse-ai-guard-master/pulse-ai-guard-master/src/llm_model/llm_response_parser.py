from __future__ import annotations

import json
import re
from dataclasses import replace
from typing import Any, Mapping

from src.llm_model.types import KeyTelemetry, LLMDiagnosisResult, LLMExplanation
from src.utils.common_mapping import TELEMETRY_DISPLAY_LABELS

_SORTED_TELEMETRY_DISPLAY_KEYS: tuple[str, ...] = tuple(sorted(TELEMETRY_DISPLAY_LABELS, key=len, reverse=True))


def humanize_telemetry_keys(text: str | None) -> str | None:
    """Defensive fallback: replace any snake_case telemetry keys the LLM may have slipped in.

    The prompt now instructs the LLM to emit display_name strings directly in prose, so this
    should be a no-op for compliant responses. Kept to protect against occasional regressions.
    """
    if not text:
        return text
    for key in _SORTED_TELEMETRY_DISPLAY_KEYS:
        text = re.sub(rf"\b{re.escape(key)}\b", TELEMETRY_DISPLAY_LABELS[key], text)
    return text


def humanize_telemetry_key_list(items: tuple[str, ...] | None) -> tuple[str, ...] | None:
    if not items:
        return items
    return tuple(humanize_telemetry_keys(item) or "" for item in items)


class LLMResponseParser:
    """Parse raw LLM text into structured HVAC diagnosis results."""

    def parse(self, raw: str) -> LLMDiagnosisResult:
        payload = self.extract_json(raw)
        return self.parse_payload(payload)

    def extract_json(self, raw: str) -> Mapping[str, Any] | list[Any]:
        text = self._strip_preamble(raw)
        if not text:
            return {}

        start = text.find("{")
        if start == -1:
            start = text.find("[")
        if start == -1:
            return {}

        parsed = self._load_json(text[start:])
        if isinstance(parsed, (Mapping, list)):
            return parsed
        return {}

    def parse_payload(self, payload: Mapping[str, Any] | list[Any]) -> LLMDiagnosisResult:
        if isinstance(payload, list):
            faults_raw = payload
            row_key_telemetry: KeyTelemetry | None = None
        else:
            faults_raw = payload.get("faults", []) or []
            row_key_telemetry = self._parse_key_telemetry(payload.get("key_telemetry"))

        faults: list[LLMExplanation] = []
        for item in faults_raw:
            if not isinstance(item, Mapping):
                continue
            fault = self._parse_fault(item)
            if not fault.is_faulty:
                fault = replace(fault, key_telemetry=None)
            elif fault.key_telemetry is None and row_key_telemetry is not None:
                fault = replace(fault, key_telemetry=row_key_telemetry)
            faults.append(fault)

        if faults and not any(f.is_faulty for f in faults):
            faults = [replace(fault, key_telemetry=None) for fault in faults]
        return LLMDiagnosisResult(faults=faults)

    def _strip_preamble(self, raw: str) -> str:
        text = (raw or "").strip()
        if not text:
            return ""
        if "</think>" in text:
            text = text.split("</think>")[-1].strip()
        if "</analysis>" in text:
            text = text.split("</analysis>")[-1].strip()
        elif "<analysis>" in text:
            brace = text.find("{", text.index("<analysis>"))
            if brace != -1:
                text = text[brace:]
        if text.startswith("```"):
            for segment in text.split("```"):
                segment = segment.strip()
                if not segment:
                    continue
                if segment.lower().startswith("json"):
                    segment = segment[4:].lstrip("\n")
                if segment.startswith("{") or segment.startswith("["):
                    return segment
        return text

    def _load_json(self, fragment: str) -> Mapping[str, Any] | list[Any] | None:
        for candidate in (fragment, fragment[: fragment.rfind("}") + 1] if "}" in fragment else fragment):
            if not candidate:
                continue
            try:
                parsed = json.loads(candidate)
            except json.JSONDecodeError:
                continue
            if isinstance(parsed, (Mapping, list)):
                return parsed

        try:
            parsed = json.loads(self._close_truncated(fragment))
        except json.JSONDecodeError:
            return None
        return parsed if isinstance(parsed, (Mapping, list)) else None

    def _close_truncated(self, fragment: str) -> str:
        stack: list[str] = []
        in_string = False
        escape = False
        for ch in fragment:
            if in_string:
                if escape:
                    escape = False
                elif ch == "\\":
                    escape = True
                elif ch == '"':
                    in_string = False
                continue
            if ch == '"':
                in_string = True
            elif ch == "{":
                stack.append("}")
            elif ch == "[":
                stack.append("]")
            elif ch in "}]" and stack and stack[-1] == ch:
                stack.pop()

        result = fragment
        if in_string:
            result += '"'
        while stack:
            result += stack.pop()
        return result

    def _parse_fault(self, item: Mapping[str, Any]) -> LLMExplanation:
        technical = item.get("technical_explanation") or item.get("explanation") or ""
        parent_id_raw = item.get("parent_id")
        parent_id = 0 if parent_id_raw is None else int(str(parent_id_raw))
        return LLMExplanation(
            fault_type=str(item.get("fault_type", "")),
            is_faulty=bool(item.get("is_faulty", False)),
            parent_id=parent_id,
            technical_explanation=humanize_telemetry_keys(str(technical)) or "",
            fault_category=self._parse_str(item.get("fault_category")),
            severity=self._parse_str(item.get("severity")),
            confidence=self._parse_str(item.get("confidence")),
            symptom_summary=humanize_telemetry_keys(self._parse_str(item.get("symptom_summary"))),
            possible_causes=humanize_telemetry_key_list(self._parse_str_list(item.get("possible_causes"))),
            recommended_checks=humanize_telemetry_key_list(self._parse_str_list(item.get("recommended_checks"))),
            key_telemetry=self._parse_key_telemetry(item.get("key_telemetry")),
        )

    def _parse_str(self, raw: Any) -> str | None:
        if raw is None:
            return None
        value = str(raw).strip()
        return value or None

    def _parse_str_list(self, raw: Any) -> tuple[str, ...] | None:
        if raw is None or not isinstance(raw, list):
            return None
        items = [str(item).strip() for item in raw if str(item).strip()]
        return tuple(items) if items else None

    def _parse_key_telemetry(self, raw: Any) -> KeyTelemetry | None:
        if raw is None:
            return None
        if isinstance(raw, Mapping):
            return self._cap_key_telemetry({str(k): v for k, v in raw.items()})
        if isinstance(raw, list):
            mapped: KeyTelemetry = {}
            for item in raw:
                if not isinstance(item, Mapping):
                    continue
                key = item.get("key") or item.get("telemetry_key")
                if key is None:
                    continue
                mapped[str(key)] = item.get("value")
            return self._cap_key_telemetry(mapped)
        return None

    def _cap_key_telemetry(self, values: KeyTelemetry) -> KeyTelemetry | None:
        if len(values) > 7:
            values = dict(list(values.items())[:7])
        return values or None
