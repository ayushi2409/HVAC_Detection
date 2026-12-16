import {
  AlertTriggerStatus,
  RuleAlertSeverity,
  RuleBasedCondition,
} from "@nclarityai/contracts";

export function convertToRuleBasedCondition(
  severity: RuleAlertSeverity | AlertTriggerStatus,
): RuleBasedCondition {
  switch (severity) {
    case "Critical":
      return "Critical";

    case "Moderate":
      return "Moderate";

    case "General":
      return "General";

    case "Stable":
      return "Stable";

    case "reviewed":
      return "Reviewed";

    default:
      return "Stable";
  }
}
