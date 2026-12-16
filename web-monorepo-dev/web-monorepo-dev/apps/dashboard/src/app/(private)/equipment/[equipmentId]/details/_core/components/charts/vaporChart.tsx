"use client";

import { IntegratedChart } from "@nclarity/shared";
import { SeriesOptions } from "@nclarity/ui";
import { ChartMapping, xEquipmentProfiles } from "@nclarityai/contracts";
import { useParams } from "next/navigation";
import { Fragment, useMemo } from "react";

import { CreateTaskSheet } from "@/app/(private)/(jobs-tasks)/tasks/_core/components/create-task-sheet";
import { CHARTS_MAPPING } from "@/app/(private)/equipment/[equipmentId]/details/_core/factory";
import { useCreateTaskFromChartPoint } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useCreateTaskFromChartPoint";
import { getVaporChartFluxQuery } from "@/app/(private)/equipment/[equipmentId]/details/_core/influxQueries";
import {
  AgChartData,
  buildCallSeries,
  buildMeasureSeries,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildAgSeries";
import { buildCrossLinesFromData } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildCrosslines";
import { useGetDataGetter } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildDataGetter";

type Props = {
  measures: ChartMapping[keyof ChartMapping][];
  equipmentProfile?: xEquipmentProfiles.EquipmentProfile;
  buildingTimezone: string | null;
  buildingId: string;
  buildingName: string;
  equipmentName: string;
};

export function VaporChart(props: Props) {
  const {
    measures,
    equipmentProfile,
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
  const vaporChartMeasures = measures.filter((chartMapping) =>
    chartMapping.chart.includes("vaporChart"),
  );

  const compressorCount = equipmentProfile?.systemProfile?.compressorCount ?? 1;
  const circuits = Array.from({ length: compressorCount }, (_, i) => i + 1);

  const vaporChartMeasureKeys = vaporChartMeasures.flatMap((m) =>
    m.multiCkt ? circuits.map((i) => `${m.key}-${i}`) : m.key,
  );

  const agSeries: SeriesOptions<AgChartData>[] = useMemo(() => {
    return [
      ...buildCallSeries(),
      ...buildMeasureSeries(
        vaporChartMeasureKeys,
        CHARTS_MAPPING.vapor,
        buildingTimezone,
      ),
    ];
  }, [vaporChartMeasureKeys, buildingTimezone]);

  const dataGetter = useGetDataGetter({
    equipmentId,
    fluxQueryBuilder: getVaporChartFluxQuery,
    chartItems: CHARTS_MAPPING.vapor,
    measuresMeta: measures,
    measureKeys: vaporChartMeasureKeys.concat([
      "callForCool",
      "callForHeat",
      "id",
    ]),
    timezone: buildingTimezone,
  });

  return (
    <Fragment>
      <IntegratedChart<AgChartData>
        title="Vapor Chart"
        series={agSeries}
        dataGetter={dataGetter}
        seriesKeys={vaporChartMeasureKeys}
        callKeys={["callForCool", "callForHeat", "noCall"]}
        defaultVisibleSeries={["llpc-1", "spc-1"]}
        visibilityStorageKey="vaporChartVisibility"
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
