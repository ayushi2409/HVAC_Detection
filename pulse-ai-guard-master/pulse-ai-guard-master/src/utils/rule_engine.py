from __future__ import annotations

import logging
from typing import Any, Callable

from src.common_types import DeviceMode
from src.utils.db.rules_db import RulesRepository
from src.utils.rule_types import RuleCondition, RuleDefinition
from src.utils.types import DeviceProfile
from src.utils.utils import to_float

logger = logging.getLogger(__name__)


class RuleEngine:

    DEVICE_PROFILE_VARIABLES: dict[str, Callable[[DeviceProfile], Any]] = {
        "tonnage": lambda profile: profile.tonnage,
        "system_type": lambda profile: profile.system_type,
        "condenser_voltage": lambda profile: profile.condenser_voltage,
    }

    def __init__(self, rules_repository: RulesRepository | None = None) -> None:
        self._rules_repository = rules_repository or RulesRepository()

    def find_matching_rules(
        self,
        device_mode: DeviceMode,
        telemetry_row: dict,
        device_profile: DeviceProfile,
    ) -> list[RuleDefinition]:
        """Returns every rule of device_mode whose conditions the row currently trips."""
        rules = self._rules_repository.fetch_rules_for_mode(device_mode)
        matches = [rule for rule in rules if self.rule_matches_telemetry_row(rule, telemetry_row, device_profile)]
        logger.info(
            "Rule evaluation: %d rule(s) checked for mode=%s, %d matched", len(rules), device_mode, len(matches)
        )
        return matches

    def rule_matches_telemetry_row(
        self, rule: RuleDefinition, telemetry_row: dict, device_profile: DeviceProfile
    ) -> bool:
        return any(
            all(self.condition_is_satisfied(condition, telemetry_row, device_profile) for condition in and_group)
            for and_group in rule.condition_sets
        )

    def condition_is_satisfied(
        self, condition: RuleCondition, telemetry_row: dict, device_profile: DeviceProfile
    ) -> bool:
        left_value = self.resolve_variable_value(condition.variable_name, telemetry_row, device_profile)
        right_value = self.resolve_comparison_operand(condition, telemetry_row, device_profile)
        if left_value is None or right_value is None:
            return False

        if condition.operator == "is_equal_to":
            return self.stringify_for_equality(left_value) == self.stringify_for_equality(right_value)
        if condition.operator == "is_greater_than":
            return to_float(left_value) > to_float(right_value)
        if condition.operator == "is_less_than":
            return to_float(left_value) < to_float(right_value)

        logger.warning("Unknown rule operator %r - treating condition as unsatisfied", condition.operator)
        return False

    @staticmethod
    def stringify_for_equality(value: Any) -> str:
        if isinstance(value, bool):
            return "1" if value else "0"
        return str(value).strip().lower()

    def resolve_variable_value(self, variable_name: str, telemetry_row: dict, device_profile: DeviceProfile) -> Any:
        profile_accessor = self.DEVICE_PROFILE_VARIABLES.get(variable_name)
        if profile_accessor is not None:
            return profile_accessor(device_profile)
        if variable_name in telemetry_row:
            return telemetry_row.get(variable_name)
        logger.warning(
            "Cannot resolve rule variable %r - no telemetry column or device profile field for it", variable_name
        )
        return None

    def resolve_comparison_operand(
        self, condition: RuleCondition, telemetry_row: dict, device_profile: DeviceProfile
    ) -> Any:
        if condition.value_type == "custom":
            return condition.comparison_value

        formula = condition.comparison_value
        for symbol, combine in ((" + ", lambda a, b: a + b), (" - ", lambda a, b: a - b), (" * ", lambda a, b: a * b)):
            if symbol in formula:
                base_name, offset_str = formula.split(symbol, 1)
                base_value = self.resolve_variable_value(base_name.strip(), telemetry_row, device_profile)
                if base_value is None:
                    return None
                return combine(to_float(base_value), to_float(offset_str.strip()))

        return self.resolve_variable_value(formula.strip(), telemetry_row, device_profile)
