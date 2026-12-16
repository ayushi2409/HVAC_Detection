"use client";

import { IntegratedChart } from "@nclarity/shared";
import { SeriesOptions } from "@nclarity/ui";
import { ChartMapping, xEquipmentProfiles } from "@nclarityai/contracts";
import { useParams } from "next/navigation";
import { Fragment, useMemo } from "react";

import { CreateTaskSheet } from "@/app/(private)/(jobs-tasks)/tasks/_core/components/create-task-sheet";
import { CHARTS_MAPPING } from "@/app/(private)/equipment/[equipmentId]/details/_core/factory";
import { useCreateTaskFromChartPoint } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useCreateTaskFromChartPoint";
import { getRefrigerantCycleChartFluxQuery } from "@/app/(private)/equipment/[equipmentId]/details/_core/influxQueries";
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

export function RefrigerantCycleChart({
  measures,
  equipmentProfile,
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
  const refrigerantCycleChartMeasures = measures.filter((chartMapping) =>
    chartMapping.chart.includes("refrigerantCycle"),
  );

  let refCircuitCount =
    equipmentProfile?.systemProfile?.numberOfRefrigerantCircuits ?? 1;

  if (equipmentProfile?.systemProfile.oilLoop && refCircuitCount > 2) {
    refCircuitCount = 2;
  } else if (refCircuitCount > 3) {
    refCircuitCount = 3;
  }

  const circuits = Array.from({ length: refCircuitCount }, (_, i) => i + 1);

  const refrigerantCycleChartMeasureKeys =
    refrigerantCycleChartMeasures.flatMap((m) => {
      if (m.multiCkt) {
        return circuits.map((i) => `${m.key}-${i}`);
      }

      return m.key;
    });

  const agSeries: SeriesOptions<AgChartData>[] = useMemo(() => {
    return [
      ...buildCallSeries(true),
      ...buildMeasureSeries(
        refrigerantCycleChartMeasureKeys,
        CHARTS_MAPPING.refrigerantCycle,
        buildingTimezone,
      ),
    ];
  }, [refrigerantCycleChartMeasureKeys, buildingTimezone]);

  const dataGetter = useGetDataGetter({
    equipmentId,
    fluxQueryBuilder: getRefrigerantCycleChartFluxQuery,
    chartItems: CHARTS_MAPPING.refrigerantCycle,
    measuresMeta: measures,
    measureKeys: refrigerantCycleChartMeasureKeys.concat([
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
        title="Refrigerant Cycle Chart"
        series={agSeries}
        dataGetter={dataGetter}
        seriesKeys={refrigerantCycleChartMeasureKeys}
        callKeys={["callForCool", "pc", "noCall"]}
        defaultVisibleSeries={["llpc-1", "spc-1", "lltc-1", "sltc-1"]}
        visibilityStorageKey="refrigerantCycleChartVisibility"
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
