"use client";

import { IntegratedChart } from "@nclarity/shared";
import { SeriesOptions } from "@nclarity/ui";
import { ChartMapping } from "@nclarityai/contracts";
import { useParams } from "next/navigation";
import { Fragment, useMemo } from "react";

import { CreateTaskSheet } from "@/app/(private)/(jobs-tasks)/tasks/_core/components/create-task-sheet";
import { CHARTS_MAPPING } from "@/app/(private)/equipment/[equipmentId]/details/_core/factory";
import { useCreateTaskFromChartPoint } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useCreateTaskFromChartPoint";
import {
  getPelicanAirQuery,
  getTelemetryAirQuery,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/influxQueries";
import {
  AgChartData,
  buildCallSeries,
  buildMeasureSeries,
  buildThermostatSeries,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildAgSeries";
import { buildCrossLinesFromData } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildCrosslines";
import { useGetAirSideDataGetter } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildDataGetter";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";

type Props = {
  measures: ChartMapping[keyof ChartMapping][];
  buildingTimezone: string | null;
  buildingId: string;
  buildingName: string;
  equipmentName: string;
};

const THERMOSTAT_KEYS = [
  "thermostat_spaceTemp",
  "thermostat_humidity",
  "thermostat_heatSetting",
  "thermostat_coolSetting",
];

export function AirChart(props: Props) {
  const {
    measures,
    buildingTimezone,
    buildingId,
    buildingName,
    equipmentName,
  } = props;
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const thermostatIntegrationActive = useFeatureFlag("thermostat_integration");
  const {
    taskPoint,
    closeTaskSheet,
    onCreateTaskFromPoint,
    onCreateTaskBlocked,
  } = useCreateTaskFromChartPoint(equipmentId);

  const effectiveThermostatKeys = useMemo(
    () => (thermostatIntegrationActive ? THERMOSTAT_KEYS : []),
    [thermostatIntegrationActive],
  );

  const airChartMeasures = useMemo(
    () =>
      measures.filter(
        (chartMapping) =>
          chartMapping.chart.includes("airChart") ||
          chartMapping.chart.includes("airDelta"),
      ),
    [measures],
  );

  const telemetryKeys = useMemo(
    () => airChartMeasures.map((m) => m.key).concat(["deltaTf", "deltaHf"]),
    [airChartMeasures],
  );

  const airChartMeasureKeys = useMemo(
    () => [...telemetryKeys, ...effectiveThermostatKeys],
    [telemetryKeys, effectiveThermostatKeys],
  );

  const agSeries: SeriesOptions<AgChartData>[] = useMemo(() => {
    return [
      ...buildCallSeries(),
      ...buildMeasureSeries(
        telemetryKeys,
        [...CHARTS_MAPPING.air.airFlow, ...CHARTS_MAPPING.air.airDelta],
        buildingTimezone,
      ),
      ...buildThermostatSeries(
        effectiveThermostatKeys,
        CHARTS_MAPPING.air.airFlow,
        buildingTimezone,
      ),
    ];
  }, [telemetryKeys, buildingTimezone, effectiveThermostatKeys]);

  const dataGetter = useGetAirSideDataGetter({
    equipmentId,
    telemetryQueryBuilder: getTelemetryAirQuery,
    pelicanQueryBuilder: getPelicanAirQuery,
    chartItems: CHARTS_MAPPING.air.airFlow,
    measuresMeta: measures,
    telemetryKeys: telemetryKeys.concat(["callForCool", "callForHeat", "id"]),
    timezone: buildingTimezone,
  });

  return (
    <Fragment>
      <IntegratedChart<AgChartData>
        title="Air Chart"
        series={agSeries}
        dataGetter={dataGetter}
        seriesKeys={airChartMeasureKeys}
        callKeys={["callForCool", "callForHeat", "noCall"]}
        visibilityStorageKey="airChartVisibility"
        timezone={buildingTimezone}
        crossLinesBuilder={buildCrossLinesFromData}
        defaultVisibleSeries={[
          "oadb-1",
          "oarh-1",
          ...(thermostatIntegrationActive ? ["thermostat_spaceTemp"] : []),
        ]}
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
