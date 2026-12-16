"use client";

import { TSDB } from "@nclarityai/contracts";
import { DateTime } from "luxon";

import { useGetTelemetryDetailsQuery } from "@/app/(private)/equipment/[equipmentId]/details/_core/queries";
import { useGetAlertsHistoryByAlertIdQuery } from "@/core/queries/alerts.queries";
import useGetEquipmentProfileQuery from "@/core/queries/equipmentProfile.queries";
import { useGetRefrigerantQuery } from "@/core/queries/refrigerants.queries";
import type { RuleInsight } from "../aiFaults.api";
import { findLabel } from "../helpers/telemetryLabels";
import {
  buildTelemetryRuleGroups,
  resolveTelemetryDisplayValue,
} from "../helpers/telemetryRuleValues";
import {
  toTriggerCondition,
  type TriggerCondition,
} from "../rule-trigger-conditions";
import { ConditionLine } from "./active-insight-rule-trigger-conditions";

type ActiveInsightRuleTelemetryProps = {
  row: RuleInsight;
};

type TelemetryRuleRow = {
  key: string;
  label: string;
  value: number | undefined;
  condition: TriggerCondition | null;
};

function RuleCell(props: { condition: TriggerCondition | null }) {
  const { condition } = props;

  if (!condition) {
    return <dd className="m-0" />;
  }

  return (
    <dd className="m-0 min-w-0">
      <ConditionLine condition={condition} />
    </dd>
  );
}

function TelemetryLoading() {
  return (
    <div className="flex animate-pulse flex-col gap-2 py-2">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="h-4 w-full rounded bg-neutral-200" />
      ))}
    </div>
  );
}

function RefrigerantRow(props: {
  value: number | undefined;
  condition: TriggerCondition | null;
}) {
  const { value, condition } = props;
  const refrigerantQuery = useGetRefrigerantQuery(value ?? 22, {
    enabled: Boolean(value),
  });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(3.5rem,auto)_minmax(0,1.4fr)] items-baseline gap-3 px-2 py-1.5">
      <dt className="m-0 min-w-0 text-sm text-black/65">Refrigerant</dt>
      <dd className="m-0 text-center text-sm font-semibold tabular-nums text-black/90">
        {refrigerantQuery.data?.name ?? "—"}
      </dd>
      <RuleCell condition={condition} />
    </div>
  );
}

function TelemetryRow(props: {
  row: TelemetryRuleRow;
  telemetry: TSDB.QlTelemetryRecord;
}) {
  const { row, telemetry } = props;

  if (row.label.split("-")[0] === "refrigerantType") {
    return <RefrigerantRow value={row.value} condition={row.condition} />;
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(3.5rem,auto)_minmax(0,1.4fr)] items-baseline gap-3 px-2 py-1.5">
      <dt className="m-0 min-w-0 text-sm text-black/65">
        {findLabel(row.label)}
      </dt>
      <dd className="m-0 text-center text-sm font-semibold tabular-nums text-black/90">
        {resolveTelemetryDisplayValue({
          label: row.label,
          value: row.value,
          telemetry,
        })}
      </dd>
      <RuleCell condition={row.condition} />
    </div>
  );
}

export function ActiveInsightRuleTelemetry(
  props: ActiveInsightRuleTelemetryProps,
) {
  const { row } = props;

  const historyQuery = useGetAlertsHistoryByAlertIdQuery(
    { alertId: row.id, ruleId: row.ruleId, equipmentId: row.equipmentId },
    0,
    { enabled: Boolean(row.id && row.ruleId && row.equipmentId) },
  );

  const trippedAt = DateTime.fromMillis(
    row.telemetryTimestamp || row.triggeredAt,
    { zone: "utc" },
  );

  const telemetryQuery = useGetTelemetryDetailsQuery({
    telemetryId: row.telemetryId,
    timeReference: trippedAt.toISO() ?? "",
  });

  const equipmentProfileId = row.equipment_details?.documentId;
  const equipmentProfileQuery = useGetEquipmentProfileQuery(
    equipmentProfileId,
    { enabled: Boolean(equipmentProfileId) },
  );

  const rule = historyQuery.data?.pages
    .flatMap((page) => page?.data ?? [])
    .find((historyRow) => historyRow.id === row.id)?.rule;

  if (historyQuery.isLoading || telemetryQuery.isLoading) {
    return <TelemetryLoading />;
  }

  if (!telemetryQuery.data) {
    return (
      <p className="m-0 text-sm text-black/45">
        Telemetry for this trigger is unavailable.
      </p>
    );
  }

  if (!rule) {
    return (
      <p className="m-0 text-sm text-black/45">
        No trigger condition recorded for this insight, so its values cannot be
        matched to the rule.
      </p>
    );
  }

  const conditionByGroupId = new Map(
    (rule.sets ?? []).flatMap((set) =>
      (set.groups ?? []).map(
        (group) => [group.id, toTriggerCondition(group)] as const,
      ),
    ),
  );

  const rows: TelemetryRuleRow[] = buildTelemetryRuleGroups({
    rule,
    telemetry: telemetryQuery.data,
    equipmentProfile: equipmentProfileQuery.data,
  }).flatMap((group) =>
    group.values.map((item, index) => ({
      key: `${group.id}-${item.label}`,
      label: item.label,
      value: item.value,
      condition: index === 0 ? conditionByGroupId.get(group.id) ?? null : null,
    })),
  );

  if (rows.length === 0) {
    return (
      <p className="m-0 text-sm text-black/45">
        No recorded values for this trigger.
      </p>
    );
  }

  return (
    <dl className="m-0 divide-x-0 divide-y divide-solid divide-neutral-100">
      <div className="sticky top-0 z-10 grid grid-cols-[minmax(0,1fr)_minmax(3.5rem,auto)_minmax(0,1.4fr)] items-baseline gap-3 border-0 border-b border-solid border-neutral-200 bg-neutral-100/80 px-2 py-2">
        <dt className="m-0 text-[11px] font-semibold uppercase tracking-wide text-black/45">
          Measure
        </dt>
        <dt className="m-0 text-center text-[11px] font-semibold uppercase tracking-wide text-black/45">
          Actual
        </dt>
        <dt className="m-0 text-[11px] font-semibold uppercase tracking-wide text-black/45">
          Rule
        </dt>
      </div>
      {rows.map((item) => (
        <TelemetryRow
          key={item.key}
          row={item}
          telemetry={telemetryQuery.data}
        />
      ))}
    </dl>
  );
}
