from __future__ import annotations
from dataclasses import dataclass


@dataclass(frozen=True)
class RuleCondition:
    variable_name: str
    operator: str  # 'is_less_than' | 'is_greater_than' | 'is_equal_to'
    value_type: str  # 'custom' | 'telemetry_value' | 'equipment_info_value' | 'calculated_value'
    comparison_value: str


@dataclass(frozen=True)
class RuleDefinition:
    id: int
    title: str
    severity: str
    recommendation: str
    description: str
    type: str  # 'cool' | 'heat' | 'idle'
    condition_sets: tuple[tuple[RuleCondition, ...], ...]
