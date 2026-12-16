import { ChartOptions } from "@nclarity/ui";
import { EquipmentType } from "@nclarityai/contracts";
import { useMemo, useState } from "react";

import {
  AgChartData,
  buildCallSeries,
  buildMeasureSeries,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildAgSeries";
import { buildMeasureByFieldKey } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildDataGetter";
import useGetEquipmentProfileQuery from "@/core/queries/equipmentProfile.queries";
import { useActiveInsightChartMeasuresQuery } from "../queries";
import {
  InsightChartType,
  calculateTimeWindow,
} from "./active-insight-chart.helpers";
import { ChartViewConfig, buildChartViews } from "./chart-views";
import { useChartAxes } from "./useChartAxes";
import { useTelemetryQuery } from "./useTelemetryQuery";

type UseActiveInsightChartProps = {
  equipmentId: string;
  equipmentProfileId?: string;
  occurredAtMs: number;
  timezone: string;
  compressorCount?: number | 1;
};

function resolveChillerCircuitCount(
  numberOfRefrigerantCircuits: number,
  hasOilLoop: boolean,
): number {
  return Math.min(numberOfRefrigerantCircuits, hasOilLoop ? 2 : 3);
}

export function useActiveInsightChart({
  equipmentId,
  equipmentProfileId,
  occurredAtMs,
  timezone,
  compressorCount,
}: UseActiveInsightChartProps) {
  const [selectedChartType, setSelectedChartType] =
    useState<InsightChartType | null>(null);
  const isValidTime = Number.isFinite(occurredAtMs);

  const equipmentProfileQuery = useGetEquipmentProfileQuery(
    equipmentProfileId ?? "",
    { enabled: Boolean(equipmentProfileId) },
  );

  const equipmentProfile = equipmentProfileQuery.data;
  const isChiller =
    equipmentProfile?.data?.equipmentInfo?.kind === EquipmentType.Chiller;
  const hasOilLoop = Boolean(equipmentProfile?.systemProfile?.oilLoop);

  const isProfileLoading =
    Boolean(equipmentProfileId) && equipmentProfileQuery.isLoading;

  const resolvedCircuitCount = Math.max(
    1,
    isChiller
      ? resolveChillerCircuitCount(
          equipmentProfile?.systemProfile?.numberOfRefrigerantCircuits ?? 1,
          hasOilLoop,
        )
      : compressorCount ?? 1,
  );

  const chartViews = useMemo(
    () =>
      buildChartViews({
        circuitCount: resolvedCircuitCount,
        isChiller,
        hasOilLoop,
      }),
    [hasOilLoop, isChiller, resolvedCircuitCount],
  );

  const chartType =
    selectedChartType && chartViews[selectedChartType]
      ? selectedChartType
      : (Object.keys(chartViews)[0] as InsightChartType);

  const activeView = chartViews[chartType] as ChartViewConfig;

  const { data: measuresMeta = [] } = useActiveInsightChartMeasuresQuery();

  const measureByFieldKey = useMemo(
    () => buildMeasureByFieldKey(activeView.chartItems, measuresMeta),
    [activeView.chartItems, measuresMeta],
  );

  const { from, to, bucket } = useMemo(
    () => calculateTimeWindow(occurredAtMs, timezone),
    [occurredAtMs, timezone],
  );

  const { data, isLoading } = useTelemetryQuery({
    equipmentId,
    occurredAtMs,
    chartType,
    activeView,
    resolvedCircuitCount,
    timezone,
    from,
    to,
    bucket,
    isEnabled: isValidTime && !isProfileLoading,
    measureByFieldKey,
  });

  const series = useMemo(
    () => [
      ...buildCallSeries(isChiller),
      ...buildMeasureSeries(
        activeView.measureKeys,
        activeView.chartItems,
        timezone,
      ),
    ],
    [activeView, isChiller, timezone],
  );

  const axes = useChartAxes({
    data,
    from,
    to,
    occurredAtMs,
    timezone,
    activeView,
  });

  const chartOptions = useMemo(
    () =>
      ({
        data: data ?? [],
        series,
        axes,
        animation: { enabled: true },
        tooltip: { enabled: true, mode: "shared", pagination: true },
        zoom: { enabled: true, buttons: { enabled: false } },
        padding: { left: 0, right: 0, top: 0, bottom: 0 },
        legend: { enabled: false },
      } as ChartOptions<AgChartData>),
    [series, axes, data],
  );

  return {
    chartType,
    setChartType: setSelectedChartType,
    chartViews,
    activeView,
    chartOptions,
    isLoading: (isProfileLoading || isLoading) && !data,
    isValidTime,
    resolvedCircuitCount,
  };
}
