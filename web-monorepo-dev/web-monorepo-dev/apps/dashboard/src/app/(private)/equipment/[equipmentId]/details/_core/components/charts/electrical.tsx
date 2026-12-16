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

export function ElectricalChart(props: Props) {
  const {
    measures,
    buildingTimezone,
    buildingId,
    buildingName,
    equipmentName,
  } = props;
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const {
    taskPoint,
    closeTaskSheet,
    onCreateTaskFromPoint,
    onCreateTaskBlocked,
  } = useCreateTaskFromChartPoint(equipmentId);
  const electricChartMeasures = measures.filter((chartMapping) =>
    chartMapping.chart.includes("electricalChart"),
  );

  const electricLegs = [1, 2, 3];
  const electricChartMeasureKeys = electricChartMeasures
    .flatMap((m) => {
      if (m.multi) {
        return electricLegs.map((i) => `${m.key}-${i}`);
      }

      return m.key;
    })
    .concat(["kwatts"]);

  const agSeries: SeriesOptions<AgChartData>[] = useMemo(() => {
    return [
      ...buildCallSeries(),
      ...buildMeasureSeries(
        electricChartMeasureKeys,
        CHARTS_MAPPING.electric,
        buildingTimezone,
      ),
    ];
  }, [electricChartMeasureKeys, buildingTimezone]);

  const dataGetter = useGetDataGetter({
    equipmentId,
    fluxQueryBuilder: getElectricChartFluxQuery,
    chartItems: CHARTS_MAPPING.electric,
    measuresMeta: measures,
    measureKeys: electricChartMeasureKeys.concat([
      "callForCool",
      "callForHeat",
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
        seriesKeys={electricChartMeasureKeys}
        callKeys={["callForCool", "callForHeat", "noCall"]}
        defaultVisibleSeries={["kwatts"]}
        visibilityStorageKey="electricalChartVisibility"
        crossLinesBuilder={buildCrossLinesFromData}
        timezone={buildingTimezone}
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
