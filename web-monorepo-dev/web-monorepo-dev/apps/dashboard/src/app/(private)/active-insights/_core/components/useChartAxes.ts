import { DateTime } from "luxon";
import { useMemo } from "react";

import { AgChartData } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildAgSeries";
import { buildCrossLinesFromData } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildCrosslines";
import {
  CALL_KEYS,
  buildInsightTimeCrossLines,
} from "./active-insight-chart.helpers";
import { ChartViewConfig } from "./chart-views";

type UseChartAxesProps = {
  data: AgChartData[] | undefined;
  from: DateTime;
  to: DateTime;
  occurredAtMs: number;
  timezone: string;
  activeView: ChartViewConfig;
};

export function useChartAxes({
  data,
  from,
  to,
  occurredAtMs,
  timezone,
  activeView,
}: UseChartAxesProps) {
  return useMemo(
    () => [
      {
        type: "time",
        position: "bottom",
        nice: false,
        min: from.toJSDate(),
        max: to.toJSDate(),
        crosshair: { enabled: false },
        crossLines: [
          ...(data ? buildCrossLinesFromData(data) : []),
          ...buildInsightTimeCrossLines({ from, occurredAtMs, timezone, to }),
        ],
        label: {
          autoRotate: false,
          formatter: ({ value }: { value: Date }) =>
            DateTime.fromJSDate(value).toBuildingTime(timezone),
        },
      },
      {
        type: "number",
        position: "left",
        nice: true,
        keys: [...activeView.measureKeys, ...CALL_KEYS],
        label: {
          enabled: true,
          spacing: 4,
          formatter: ({ value }: { value: number }) =>
            Number.isInteger(value) ? value.toString() : value.toFixed(2),
        },
      },
    ],
    [data, from, to, occurredAtMs, timezone, activeView.measureKeys],
  );
}
