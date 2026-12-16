import { makeHumanReadableString } from "@nclarity/shared";
import { AlertSeverityIcon } from "@nclarity/ui";
import { AlertTriggerStatus } from "@nclarityai/contracts";
import { compact } from "lodash";
import { DateTime } from "luxon";

import { AlertHistoryResponseData } from "@/core/services/alerts.service";
import { severityColors } from "../../hooks/useEquipmentStatus";

type InsightHistoryItemProps = {
  insight: AlertHistoryResponseData;
};

function getMetaText(insight: AlertHistoryResponseData) {
  const arr = [
    insight.equipment?.building?.customer?.name,
    insight.equipment?.building?.name,
    insight.equipment?.pulseId,
  ];

  return compact(arr).join(", ");
}

export function InsightHistoryItem(props: InsightHistoryItemProps) {
  const { insight } = props;
  const triggeredTime = DateTime.fromISO(insight.time);

  return (
    <div className="flex gap-2 border-x-0 border-b-0 border-t border-solid border-gray-200 px-4 last-of-type:border-b">
      <div className="flex items-center justify-center">
        <AlertSeverityIcon
          color={severityColors[insight.ruleset?.alert.severity]}
          stroke={severityColors[insight.ruleset?.alert.severity]}
          fill={severityColors[insight.ruleset?.alert.severity]}
          className="h-12 w-12"
        />
      </div>
      <div className="relative flex w-full flex-col gap-1 p-2">
        <p className="m-0 text-sm font-semibold">
          {insight.ruleset?.alert.name}
        </p>
        <p className="m-0 text-xs text-black/60">
          {makeHumanReadableString(
            insight.status ?? AlertTriggerStatus.TRIGGERED,
          )}
        </p>
        <p className="absolute right-2 top-2 m-0 text-xs text-black/60">
          {triggeredTime.toRelative()}
        </p>
        <p className="m-0 text-sm text-black/80">{getMetaText(insight)}</p>
      </div>
    </div>
  );
}
