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
  equipmentProfile: xEquipmentProfiles.EquipmentProfile;
  buildingTimezone: string | null;
  buildingId: string;
  buildingName: string;
  equipmentName: string;
};

export function ChillerAirChart({
  measures,
  equipmentProfile: _equipmentProfile,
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
  const chillerAirChartMeasures = measures.filter((chartMapping) =>
    chartMapping.chart.includes("chillerAirChart"),
  );

  const chillerAirChartMeasureKeys = chillerAirChartMeasures.map((m) => m.key);

  const agSeries: SeriesOptions<AgChartData>[] = useMemo(() => {
    return [
      ...buildCallSeries(true),
      ...buildMeasureSeries(
        chillerAirChartMeasureKeys,
        CHARTS_MAPPING.chillerAirChart,
        buildingTimezone,
      ),
    ];
  }, [chillerAirChartMeasureKeys, buildingTimezone]);

  const dataGetter = useGetDataGetter({
    equipmentId,
    fluxQueryBuilder: getChillerWaterLoopChartFluxQuery,
    chartItems: CHARTS_MAPPING.chillerAirChart,
    measuresMeta: measures,
    measureKeys: chillerAirChartMeasureKeys.concat([
      "pc",
      "callForCool",
      "noCall",
      "id",
    ]),
    timezone: buildingTimezone,
  });

  return (
    <Fragment>
      <IntegratedChart<AgChartData>
        title="Air Chart"
        series={agSeries}
        dataGetter={dataGetter}
        seriesKeys={chillerAirChartMeasureKeys}
        callKeys={["callForCool", "pc", "noCall"]}
        defaultVisibleSeries={["oadb-1", "oarh-1"]}
        visibilityStorageKey="chillerAirChartVisibility"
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
