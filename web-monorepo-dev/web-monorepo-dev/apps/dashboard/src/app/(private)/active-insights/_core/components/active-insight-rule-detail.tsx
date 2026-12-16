"use client";

import { BuildingOffice2Icon, ClockIcon } from "@heroicons/react/24/outline";

import type { RuleInsight } from "../aiFaults.api";
import { getSeveritySolidClasses } from "../insights-helpers";
import type { ActiveInsightListItem } from "../service.ssr";
import { ActiveInsightBuildingDetailsPopover } from "./active-insight-building-details-popover";
import { ActiveInsightRuleActions } from "./active-insight-rule-actions";
import { ActiveInsightRuleChart } from "./active-insight-rule-chart";
import { ActiveInsightRuleTelemetryCard } from "./active-insight-rule-notes";
import { ActiveInsightRuleSummary } from "./active-insight-rule-summary";
import { ActiveInsightUnitDetailsPopover } from "./active-insight-unit-details-popover";

type ActiveInsightRuleDetailHeaderProps = {
  row: RuleInsight;
  listItem: ActiveInsightListItem;
};

type ActiveInsightRuleDetailProps = {
  row: RuleInsight;
  listItem: ActiveInsightListItem;
};

export function ActiveInsightRuleDetailHeader(
  props: ActiveInsightRuleDetailHeaderProps,
) {
  const { row, listItem } = props;

  const isTriggered = row.status === "triggered";

  return (
    <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="min-w-0 flex-1">
        <h2 className="m-0 text-lg font-semibold leading-snug text-black/90 lg:text-xl">
          {listItem.title}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {listItem.severity ? (
            <span
              className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${getSeveritySolidClasses(
                listItem.severity,
              )}`}
            >
              {listItem.severity}
            </span>
          ) : null}
          <span className="inline-flex min-w-0 max-w-[14rem] items-center gap-1 text-xs leading-tight text-black/60">
            <ClockIcon
              aria-hidden
              className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-black/40"
            />
            <span className="min-w-0 truncate">{listItem.timeAgo}</span>
          </span>
          <ActiveInsightUnitDetailsPopover
            equipmentId={listItem.equipmentId}
            equipmentProfileId={listItem.equipmentProfileId}
            href={`/equipment/${listItem.equipmentId}/details?equipmentProfileId=${listItem.equipmentProfileId}`}
            label={listItem.equipmentLabel}
          />
          {row.equipment_details.building ? (
            <ActiveInsightBuildingDetailsPopover
              building={row.equipment_details.building}
              label={listItem.location}
            />
          ) : (
            <span className="inline-flex min-w-0 max-w-[14rem] items-center gap-1 text-xs leading-tight text-black/60">
              <BuildingOffice2Icon
                aria-hidden
                className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-black/40"
              />
              <span className="min-w-0 truncate">{listItem.location}</span>
            </span>
          )}
        </div>
      </div>

      {isTriggered ? (
        <div className="shrink-0 self-start sm:self-center">
          <ActiveInsightRuleActions row={row} />
        </div>
      ) : null}
    </div>
  );
}

export function ActiveInsightRuleDetail(props: ActiveInsightRuleDetailProps) {
  const { row, listItem } = props;

  return (
    <div className="flex min-h-[480px] min-w-0 flex-1 flex-col gap-4 rounded-lg border border-solid border-neutral-200 bg-white p-4 shadow-sm sm:p-6">
      <ActiveInsightRuleChart row={row} timezone={listItem.buildingTimezone} />

      <div className="grid flex-1 gap-3 lg:grid-cols-[3fr_2fr]">
        <ActiveInsightRuleSummary
          row={row}
          buildingTimezone={listItem.buildingTimezone}
        />
        <ActiveInsightRuleTelemetryCard row={row} />
      </div>
    </div>
  );
}
