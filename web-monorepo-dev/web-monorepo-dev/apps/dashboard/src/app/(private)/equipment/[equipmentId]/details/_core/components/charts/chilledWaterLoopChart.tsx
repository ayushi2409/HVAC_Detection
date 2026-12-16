"use client";

import { IntegratedChart } from "@nclarity/shared";
import { SeriesOptions } from "@nclarity/ui";
import { ChartMapping, xEquipmentProfiles } from "@nclarityai/contracts";
import { useParams } from "next/navigation";
import { Fragment, useMemo } from "react";

import { CreateTaskSheet } from "@/app/(private)/(jobs-tasks)/tasks/_core/components/create-task-sheet";
import { CHARTS_MAPPING } from "@/app/(private)/equipment/[equipmentId]/details/_core/factory";
import { useCreateTaskFromChartPoint } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useCreateTaskFromChartPoint";
import { getChillerWaterLoopChartFluxQuery } from "@/app/(private)/equipment/[equipmentId]/details/_core/influxQueries";
import {
  AgChartData,
  buildCallSeries,
  buildMeasureSeries,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildAgSeries";
import { buildCrossLinesFromData } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildCrosslines";
import { useGetDataGetter } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildDataGetter";

type Props = {
  measures: ChartMapping[keyof ChartMapping][];
  buildingTimezone: string | null;
  equipmentProfile?: xEquipmentProfiles.EquipmentProfile;
  buildingId: string;
  buildingName: string;
  equipmentName: string;
};

export function ChilledWaterLoopChart({
  measures,
  buildingTimezone,
  equipmentProfile,
  buildingId,
  buildingName,
  equipmentName,
}: Props) {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const {
    taskPoint,
    closeTaskSheet,
    onCreateTaskFromPoint,
    onCreateTaskBlocked,
  } = useCreateTaskFromChartPoint(equipmentId);
  const chillerWaterChartMeasures = measures.filter(
    (chartMapping) =>
      chartMapping.chart.includes("chillerAirChart") ||
      chartMapping.chart.includes("chillerWaterLoop"),
  );

  const hasOilLoop = equipmentProfile?.systemProfile?.oilLoop ?? false;

  const chillerWaterChartMeasureKeys = chillerWaterChartMeasures
    .map((m) => m.key)
    .filter((key) => {
      // If no oil loop, filter out oil-specific keys
      if (!hasOilLoop && ["ort", "orp", "ost", "osp"].includes(key)) {
        return false;
      }

      return true;
    });

  const agSeries: SeriesOptions<AgChartData>[] = useMemo(() => {
    return [
      ...buildCallSeries(true),
      ...buildMeasureSeries(
        chillerWaterChartMeasureKeys,
        CHARTS_MAPPING.chillerWaterLoop,
        buildingTimezone,
      ),
    ];
  }, [chillerWaterChartMeasureKeys, buildingTimezone]);

  const defaultVisibleSeries = hasOilLoop
    ? ["callForCool", "noCall", "pc", "wrt", "wst", "ort", "ost"]
    : ["callForCool", "noCall", "pc", "wrt", "wst"];

  const dataGetter = useGetDataGetter({
    equipmentId,
    fluxQueryBuilder: getChillerWaterLoopChartFluxQuery,
    chartItems: CHARTS_MAPPING.chillerWaterLoop,
    measuresMeta: measures,
    measureKeys: chillerWaterChartMeasureKeys.concat([
      "callForCool",
      "pc",
      "noCall",
      "id",
    ]),
    timezone: buildingTimezone,
  });

  return (
    <Fragment>
      <IntegratedChart<AgChartData>
        title="Water Loop"
        series={agSeries}
        dataGetter={dataGetter}
        seriesKeys={chillerWaterChartMeasureKeys}
        callKeys={["callForCool", "pc", "noCall"]}
        defaultVisibleSeries={defaultVisibleSeries}
        visibilityStorageKey="chillerWaterLoopChartVisibility"
        timezone={buildingTimezone}
        crossLinesBuilder={buildCrossLinesFromData}
        onCreateTaskFromPoint={onCreateTaskFromPoint}
        onCreateTaskBlocked={onCreateTaskBlocked}
      />
      <CreateTaskSheet
        mode="locked"
        open={taskPoint !== null}
        origin="FROM_CHART"
        originId={taskPoint?.id}
        originTimestamp={taskPoint?._time?.toISOString()}
        equipment={{
          buildingId,
          buildingName,
          equipmentId,
          equipmentName,
        }}
        onOpenChange={(open) => !open && closeTaskSheet()}
      />
    </Fragment>
  );
}
