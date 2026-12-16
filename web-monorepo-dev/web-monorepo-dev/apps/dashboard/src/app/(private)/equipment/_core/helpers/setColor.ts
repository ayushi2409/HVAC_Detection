import { UnresolvedAlert } from "@nclarity/shared";
import { DateTime } from "luxon";

export function setColor(alert: UnresolvedAlert) {
  const triggeredAt = alert.lastTriggeredAt;
  const time = DateTime.fromMillis(triggeredAt);
  const now = DateTime.now();

  if (now.diff(time).as("months") > 1) {
    return "gray";
  }

  const alertSeverity = alert.alert.severity;

  return `alert-${alertSeverity}`;
}
