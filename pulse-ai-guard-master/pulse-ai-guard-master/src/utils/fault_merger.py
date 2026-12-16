from __future__ import annotations

from typing import Iterable

from src.llm_model.types import KeyTelemetry, LLMExplanation
from src.utils.task_types import MergedTaskFields


class FaultMerger:
    def __init__(
        self, symptom_separator: str = "; ", label_separator: str = ", ", explanation_separator: str = "\n\n", /
    ) -> None:
        self._symptom_separator = symptom_separator
        self._label_separator = label_separator
        self._explanation_separator = explanation_separator

    def merge_faulty_explanations(self, faults: list[LLMExplanation], /) -> MergedTaskFields | None:
        faulty_faults = [fault for fault in faults if fault.is_faulty]
        if not faulty_faults:
            return None
        return MergedTaskFields(
            self.merge_symptom_summaries(faulty_faults),
            self.merge_recommended_checks(faulty_faults),
            self.merge_possible_causes(faulty_faults),
            self.merge_technical_explanations(faulty_faults),
            self.merge_key_telemetry(faulty_faults),
            self.merge_fault_categories(faulty_faults),
            self.merge_fault_types(faulty_faults),
        )

    def merge_symptom_summaries(self, faulty_faults: list[LLMExplanation], /) -> str | None:
        summaries = self.collect_unique_values(fault.symptom_summary for fault in faulty_faults)
        return self._symptom_separator.join(summaries) if summaries else None

    def merge_technical_explanations(self, faulty_faults: list[LLMExplanation], /) -> str | None:
        explanations = self.collect_unique_values(fault.technical_explanation for fault in faulty_faults)
        return self._explanation_separator.join(explanations) if explanations else None

    def merge_recommended_checks(self, faulty_faults: list[LLMExplanation], /) -> tuple[str, ...]:
        checks = (check for fault in faulty_faults for check in (fault.recommended_checks or ()))
        return tuple(self.collect_unique_values(checks))

    def merge_possible_causes(self, faulty_faults: list[LLMExplanation], /) -> tuple[str, ...]:
        causes = (cause for fault in faulty_faults for cause in (fault.possible_causes or ()))
        return tuple(self.collect_unique_values(causes))

    def merge_key_telemetry(self, faulty_faults: list[LLMExplanation], /) -> KeyTelemetry | None:
        merged: KeyTelemetry = {}
        for fault in faulty_faults:
            if fault.key_telemetry:
                merged.update(fault.key_telemetry)
        return merged or None

    def merge_fault_categories(self, faulty_faults: list[LLMExplanation], /) -> str | None:
        categories = self.collect_unique_values(fault.fault_category for fault in faulty_faults)
        return self._label_separator.join(categories) if categories else None

    def merge_fault_types(self, faulty_faults: list[LLMExplanation], /) -> str | None:
        fault_types = self.collect_unique_values(fault.fault_type for fault in faulty_faults)
        return self._label_separator.join(fault_types) if fault_types else None

    def collect_unique_values(self, values: Iterable[str | None], /) -> list[str]:
        ordered: list[str] = []
        seen: set[str] = set()
        for value in values:
            cleaned = (value or "").strip()
            if cleaned and cleaned not in seen:
                seen.add(cleaned)
                ordered.append(cleaned)
        return ordered
