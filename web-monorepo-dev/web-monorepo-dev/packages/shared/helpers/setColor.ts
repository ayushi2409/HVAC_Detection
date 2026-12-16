import { AlertTriggerStatus } from "@nclarityai/contracts";
import { DateTime } from "luxon";

import { UnresolvedAlert, severityConditionMap } from "../alerts/index";
import { convertToRuleBasedCondition } from "./convertToRuleBasedCondition";

export function setColor(alert: UnresolvedAlert) {
  const triggeredAt = alert.lastTriggeredAt;

  if (triggeredAt) {
    const time = DateTime.fromMillis(triggeredAt);
    const now = DateTime.now();

    if (now.diff(time).as("months") > 1) {
      return "zinc";
    }
  }

  const severity =
    alert.status === AlertTriggerStatus.REVIEWED
      ? alert.status
      : alert.alert.severity;
  const ruleBasedConditionKey = convertToRuleBasedCondition(severity);

  return severityConditionMap[ruleBasedConditionKey] || "zinc";
}
