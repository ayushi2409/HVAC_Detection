import type { MeasureMeta } from "@nclarity/shared";
import { TSDB } from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";
import { DateTime } from "luxon";

import { TelemetryService } from "@/app/(private)/equipment/[equipmentId]/details/_core/service";
import { InsightChartType } from "./active-insight-chart.helpers";
import { ChartViewConfig } from "./chart-views";

type UseTelemetryQueryProps = {
  equipmentId: string;
  occurredAtMs: number;
  chartType: InsightChartType;
  activeView: ChartViewConfig;
  resolvedCircuitCount: number;
  timezone: string;
  from: DateTime;
  to: DateTime;
  bucket: string;
  isEnabled: boolean;
  measureByFieldKey: Map<string, MeasureMeta>;
};

export function useTelemetryQuery({
  equipmentId,
  occurredAtMs,
  chartType,
  activeView,
  resolvedCircuitCount,
  timezone,
  from,
  to,
  bucket,
  isEnabled,
  measureByFieldKey,
}: UseTelemetryQueryProps) {
  return useQuery({
    queryKey: [
      "active-insight-chart",
      equipmentId,
      occurredAtMs,
      resolvedCircuitCount,
      chartType,
      measureByFieldKey.size,
    ],
    queryFn: async () => {
      const fluxQuery = activeView.buildFluxQuery({
        equipmentId,
        from,
        to,
        bucket,
      });
      const records = await TelemetryService.getTelemetryWithQuery<
        TSDB.TelemetryRecord & { noCall?: boolean }
      >(fluxQuery);

      return activeView.mapRecords({ records, timezone, measureByFieldKey });
    },
    enabled: isEnabled,
    keepPreviousData: true,
  });
}
