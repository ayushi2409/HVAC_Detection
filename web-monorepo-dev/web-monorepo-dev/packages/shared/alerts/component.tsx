"use client";

import { BadgeButton, TextButton, Tooltip } from "@nclarity/ui";
import { TextButtonProps } from "@nclarity/ui/button/text";
import { SparklesIcon } from "@heroicons/react/24/outline";
import {
  AlertTriggerStatus,
  RuleAlertSeverityScale,
  RuleBasedCondition,
} from "@nclarityai/contracts";
import { DateTime } from "luxon";
import { useState } from "react";

import { makeHumanReadableString, setColor } from "../helpers";
import { useIntersectionObserver } from "../hooks/observer";
import {
  useGetAlertsForEquipmentQuery,
  useGetUnresolvedAiFaultsQuery,
} from "./query";

export const severityConditionMap: Record<
  RuleBasedCondition,
  "red" | "orange" | "yellow" | "green" | "reviewed"
> = {
  Stable: "green",
  General: "yellow",
  Moderate: "orange",
  Critical: "red",
  Reviewed: "reviewed",
} as const;

export const alertTriggerStatusColorMap: Record<
  AlertTriggerStatus,
  "red" | "green" | "reviewed"
> = {
  [AlertTriggerStatus.TRIGGERED]: "red",
  [AlertTriggerStatus.REVIEWED]: "reviewed",
  [AlertTriggerStatus.RESOLVED]: "green",
} as const;

export function ListAlertsByDevice(props: {
  equipmentId: string;
  showAiInsights?: boolean;
}) {
  const { equipmentId, showAiInsights = false } = props;
  const [shouldFetch, setShouldFetch] = useState(false);
  const targetRef = useIntersectionObserver<HTMLDivElement>(
    () => setShouldFetch(true),
    { rootMargin: "0px 0px 0px 0px" },
  );

  const query = useGetAlertsForEquipmentQuery(equipmentId, {
    enabled: shouldFetch,
  });
  const aiFaultsQuery = useGetUnresolvedAiFaultsQuery(equipmentId, {
    enabled: shouldFetch && showAiInsights,
  });

  if (!shouldFetch) {
    return <div ref={targetRef} className="h-6 w-16 rounded-md bg-gray-200" />;
  }

  // Whichever list lands first renders; the other joins in when it arrives.
  // With AI insights off that query never runs, so only the alerts one counts.
  if (query.isLoading && (!showAiInsights || aiFaultsQuery.isLoading)) {
    return (
      <div className="flex animate-pulse flex-row items-center justify-between gap-x-2">
        <div className="h-6 w-16 rounded-md bg-gray-200" />
        <div className="h-6 w-16 rounded-md bg-gray-200" />
      </div>
    );
  }

  if (query.isError && (!showAiInsights || aiFaultsQuery.isError)) {
    return null;
  }

  const aiFaults = showAiInsights ? aiFaultsQuery.data ?? [] : [];

  if ((query.data ?? []).length === 0 && aiFaults.length === 0) {
    return <span>-</span>;
  }

  const sortedAlerts = (query.data ?? []).sort((itemA, itemB) => {
    const orderExpected = [
      "truckDispatch",
      "serviceManagerReview",
      "scheduleWithNextPM",
    ];

    return (
      orderExpected.indexOf(itemA.alert.dispatcherAction) -
      orderExpected.indexOf(itemB.alert.dispatcherAction)
    );
  });

  return (
    <div className="flex flex-row flex-wrap items-center justify-start gap-1">
      {sortedAlerts?.map((unresolvedAlert) => {
        const searchParams = new URLSearchParams(window.location.search);

        searchParams.append("insightId", unresolvedAlert.id);
        searchParams.append("equipmentId", unresolvedAlert.equipmentId);
        searchParams.append("view", "insightModal");

        return (
          <Tooltip
            key={`${unresolvedAlert.alert.id}_${unresolvedAlert.lastTriggeredAt}`}
            title={`${
              unresolvedAlert.alert.name
            } was tripped ${DateTime.fromMillis(
              unresolvedAlert.lastTriggeredAt ?? 0,
            ).toRelative()}`}
          >
            <BadgeButton
              truncate
              color={setColor(unresolvedAlert)}
              onClick={() => {
                const location = window.location.pathname;

                // @ts-expect-error - next is defined in the window object
                if (window.next) {
                  // @ts-expect-error - next is defined in the window object
                  window.next.router.push(
                    `${location}?${searchParams.toString()}`,
                  );
                } else {
                  window.location.href = `${location}?${searchParams.toString()}`;
                }
              }}
            >
              {unresolvedAlert.alert.name}
            </BadgeButton>
          </Tooltip>
        );
      })}
      {aiFaults.map((fault) => {
        const searchParams = new URLSearchParams(window.location.search);

        searchParams.append("aiFaultId", String(fault.id));
        searchParams.append("equipmentId", equipmentId);
        searchParams.append("view", "aiInsightModal");

        return (
          <Tooltip
            key={`aiFault_${fault.id}`}
            title={`${fault.fault_type} was detected ${DateTime.fromISO(
              fault.ts_time,
            ).toRelative()}`}
          >
            <BadgeButton
              truncate
              color={severityConditionMap.Critical}
              aria-label={`AI insight: ${fault.fault_type}`}
              onClick={() => {
                const location = window.location.pathname;

                // @ts-expect-error - next is defined in the window object
                if (window.next) {
                  // @ts-expect-error - next is defined in the window object
                  window.next.router.push(
                    `${location}?${searchParams.toString()}`,
                  );
                } else {
                  window.location.href = `${location}?${searchParams.toString()}`;
                }
              }}
            >
              <SparklesIcon
                aria-hidden
                className="mr-1 inline h-3.5 w-3.5 shrink-0 align-text-bottom"
              />
              {fault.fault_type}
            </BadgeButton>
          </Tooltip>
        );
      })}
    </div>
  );
}

export function AlertDispatcherAction(
  props: {
    equipmentId: string;
    shouldDisplayButton?: boolean;
  } & TextButtonProps,
) {
  const { equipmentId: deviceId, shouldDisplayButton, ...buttonProps } = props;
  const query = useGetAlertsForEquipmentQuery(deviceId);

  if (query.isLoading) {
    return (
      <div className="flex animate-pulse flex-row items-center justify-between gap-x-2 p-2">
        <div className="h-6 w-16 rounded-md bg-gray-200" />
        <div className="h-6 w-16 rounded-md bg-gray-200" />
      </div>
    );
  }

  if (query.isError) {
    return null;
  }

  const sortedBySeverity = query.data.sort(
    (a, b) =>
      RuleAlertSeverityScale[a.alert.severity as RuleBasedCondition] -
      RuleAlertSeverityScale[b.alert.severity as RuleBasedCondition],
  );

  const action = sortedBySeverity[0]?.alert.dispatcherAction;

  if (!action) {
    return null;
  }

  if (!shouldDisplayButton) {
    return <span>{makeHumanReadableString(action)}</span>;
  }

  return (
    <TextButton {...buttonProps}>{makeHumanReadableString(action)}</TextButton>
  );
}
