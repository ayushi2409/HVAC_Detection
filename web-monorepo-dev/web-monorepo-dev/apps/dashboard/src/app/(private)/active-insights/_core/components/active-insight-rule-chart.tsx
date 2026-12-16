"use client";

import type { RuleInsight } from "../aiFaults.api";
import { ActiveInsightChart } from "./active-insight-chart";

type ActiveInsightRuleChartProps = {
  row: RuleInsight;
  timezone: string;
};

export function ActiveInsightRuleChart(props: ActiveInsightRuleChartProps) {
  const { row, timezone } = props;

  const occurredAtMs = row.telemetryTimestamp || row.triggeredAt;

  return (
    <ActiveInsightChart
      compressorCount={row.equipment_details?.compressorCount ?? 1}
      equipmentId={row.equipmentId}
      equipmentProfileId={row.equipment_details?.documentId}
      occurredAtMs={occurredAtMs}
      timezone={timezone}
    />
  );
}
