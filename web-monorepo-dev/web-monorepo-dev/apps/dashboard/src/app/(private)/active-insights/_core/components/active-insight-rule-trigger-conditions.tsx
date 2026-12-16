"use client";

import { Fragment } from "react";

import { useGetAlertsHistoryByAlertIdQuery } from "@/core/queries/alerts.queries";
import {
  getTriggerConditionRule,
  type TriggerCondition,
} from "../rule-trigger-conditions";

type ActiveInsightRuleTriggerConditionsProps = {
  alertId: string;
  ruleId: string;
  equipmentId: string;
};

function Connector(props: { label: string }) {
  const { label } = props;

  return (
    <span className="text-xs font-semibold uppercase tracking-wide text-black/35">
      {label}
    </span>
  );
}

/** Also used in the Telemetry table's Rule column, so both read the same. */
export function ConditionLine(props: { condition: TriggerCondition }) {
  const { condition } = props;

  return (
    <p className="m-0 flex flex-wrap items-center gap-1.5 text-sm">
      {condition.parts.map((part, index) =>
        part.kind === "label" ? (
          <span
            key={index}
            className="bg-brand/10 rounded px-1.5 py-0.5 font-semibold text-black/90"
          >
            {part.text}
          </span>
        ) : (
          <span key={index} className="font-medium text-black/50">
            {part.text}
          </span>
        ),
      )}
    </p>
  );
}

export function ActiveInsightRuleTriggerConditions(
  props: ActiveInsightRuleTriggerConditionsProps,
) {
  const { alertId, ruleId, equipmentId } = props;

  // Same hook the equipment insight-history dialog uses, so both share one
  // cache entry and pick up the existing resolve/review invalidations.
  const historyQuery = useGetAlertsHistoryByAlertIdQuery(
    { alertId, ruleId, equipmentId },
    0,
    { enabled: Boolean(alertId && ruleId && equipmentId) },
  );

  if (historyQuery.isLoading) {
    return (
      <p className="m-0 text-sm text-black/45">Loading trigger condition…</p>
    );
  }

  if (historyQuery.isError) {
    return (
      <p className="m-0 text-sm text-black/45">
        Unable to load the trigger condition for this insight.
      </p>
    );
  }

  const rows =
    historyQuery.data?.pages.flatMap((page) => page?.data ?? []) ?? [];
  const rule = getTriggerConditionRule(rows, alertId);

  if (!rule) {
    return (
      <p className="m-0 text-sm text-black/45">
        No trigger condition recorded for this insight.
      </p>
    );
  }

  // Multiple sets need a visible boundary, otherwise the set-level and the
  // condition-level connectors read as one flat list.
  const hasMultipleSets = rule.sets.length > 1;

  return (
    <div className="flex flex-col items-start gap-2">
      {rule.sets.map((set, setIndex) => (
        <Fragment key={set.id}>
          {setIndex > 0 ? (
            <Connector label={rule.conditionalOperatorLabel} />
          ) : null}
          <div
            className={
              hasMultipleSets
                ? "flex flex-col items-start gap-1.5 border-0 border-l-2 border-solid border-neutral-200 pl-3"
                : "flex flex-col items-start gap-1.5"
            }
          >
            {set.conditions.map((condition, index) => (
              <Fragment key={condition.id}>
                {index > 0 ? <Connector label={set.joinLabel} /> : null}
                <ConditionLine condition={condition} />
              </Fragment>
            ))}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
