"use client";

import { IntegratedChart } from "@nclarity/shared";
import { SeriesOptions } from "@nclarity/ui";
import { ChartMapping } from "@nclarityai/contracts";
import { useParams } from "next/navigation";
import { Fragment, useMemo } from "react";

import { CreateTaskSheet } from "@/app/(private)/(jobs-tasks)/tasks/_core/components/create-task-sheet";
import { CHARTS_MAPPING } from "@/app/(private)/equipment/[equipmentId]/details/_core/factory";
import { useCreateTaskFromChartPoint } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useCreateTaskFromChartPoint";
import { getElectricChartFluxQuery } from "@/app/(private)/equipment/[equipmentId]/details/_core/influxQueries";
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
  buildingId: string;
  buildingName: string;
  equipmentName: string;
};

export function ChillerElectricChart({
  measures,
  buildingTimezone,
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
  const chillerElectricChartMeasures = measures.filter((chartMapping) =>
    chartMapping.chart.includes("electricalChart"),
  );

  const chillerElectricChartMeasureKeys = chillerElectricChartMeasures.flatMap(
    (m) => {
      if (m.multi) {
        return [1, 2, 3].map((i) => `${m.key}-${i}`);
      }

      return m.key;
    },
  );

  const agSeries: SeriesOptions<AgChartData>[] = useMemo(() => {
    return [
      ...buildCallSeries(true),
      ...buildMeasureSeries(
        chillerElectricChartMeasureKeys,
        CHARTS_MAPPING.chillerElectric,
        buildingTimezone,
      ),
    ];
  }, [chillerElectricChartMeasureKeys, buildingTimezone]);

  const dataGetter = useGetDataGetter({
    equipmentId,
    fluxQueryBuilder: getElectricChartFluxQuery,
    chartItems: CHARTS_MAPPING.chillerElectric,
    measuresMeta: measures,
    measureKeys: chillerElectricChartMeasureKeys.concat([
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
        title="Electrical Chart"
        series={agSeries}
        dataGetter={dataGetter}
        seriesKeys={chillerElectricChartMeasureKeys}
        callKeys={["callForCool", "pc", "noCall"]}
        defaultVisibleSeries={["kWatts"]}
        visibilityStorageKey="chillerElectricChartVisibility"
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
