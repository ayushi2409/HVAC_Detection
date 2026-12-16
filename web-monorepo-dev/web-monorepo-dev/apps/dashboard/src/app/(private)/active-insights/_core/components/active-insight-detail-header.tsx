"use client";

import { BuildingOffice2Icon, ClockIcon } from "@heroicons/react/24/outline";

import {
  buildTaskDescriptionFromInsight,
  getSeveritySolidClasses,
} from "../insights-helpers";
import type { ActiveInsightListItem, AiFault } from "../service.ssr";
import { ActiveInsightBuildingDetailsPopover } from "./active-insight-building-details-popover";
import { ActiveInsightDetailActions } from "./active-insight-detail-actions";
import { ActiveInsightStatusBadges } from "./active-insight-status-badges";
import { ActiveInsightUnitDetailsPopover } from "./active-insight-unit-details-popover";

type ActiveInsightDetailHeaderProps = {
  fault: AiFault;
  listItem: ActiveInsightListItem;
  hasUnresolvedChildren?: boolean;
  hasCriticalChildFault?: boolean;
  hasCriticalParentFault?: boolean;
};

export function ActiveInsightDetailHeader(
  props: ActiveInsightDetailHeaderProps,
) {
  const {
    fault,
    listItem,
    hasUnresolvedChildren = false,
    hasCriticalChildFault = false,
    hasCriticalParentFault = false,
  } = props;

  return (
    <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="min-w-0 flex-1">
        <h2 className="m-0 text-lg font-semibold leading-snug text-black/90 lg:text-xl">
          {listItem.title}
        </h2>
        <div className="mt-1 flex flex-wrap items-center gap-1">
          {hasUnresolvedChildren ? (
            <span className="rounded border border-solid border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900">
              Has unresolved children
            </span>
          ) : null}
          <ActiveInsightStatusBadges
            isResolved={listItem.isResolved}
            isReviewed={listItem.isReviewed}
            resolutionCategory={listItem.resolutionCategory}
            variant="detail"
          />
          {hasCriticalChildFault ? (
            <span className="rounded border border-solid border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-900">
              Child Fault: Critical
            </span>
          ) : null}
          {hasCriticalParentFault ? (
            <span className="rounded border border-solid border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-900">
              Parent Fault: Critical
            </span>
          ) : null}
        </div>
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
          {fault.equipment_details?.building ? (
            <ActiveInsightBuildingDetailsPopover
              building={fault.equipment_details.building}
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
      <div className="shrink-0 self-start sm:self-center">
        <ActiveInsightDetailActions
          apiFaultId={fault.id}
          deviceId={fault.device_id}
          detectedAt={listItem.timeAgo}
          isReviewed={listItem.isReviewed}
          isResolved={listItem.isResolved}
          instructions={fault.instructions}
          equipmentDetails={fault.equipment_details}
          taskDescription={buildTaskDescriptionFromInsight(fault)}
        />
      </div>
    </div>
  );
}
