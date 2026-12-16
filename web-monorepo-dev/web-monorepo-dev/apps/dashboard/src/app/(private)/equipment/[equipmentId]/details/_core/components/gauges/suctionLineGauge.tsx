"use client";

import { telemetryMath as math } from "@nclarity/shared";
import {
  GaugeChart,
  createTrapeziumRangeShape,
  type GaugeOptions,
} from "@nclarity/ui";
import { TSDB } from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";
import { DateTime } from "luxon";

import { EmptyGauge } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/gauges/emptyGauge";
import { TelemetryService } from "@/app/(private)/equipment/[equipmentId]/details/_core/service";
import { useDigitalGaugesStore } from "@/app/(private)/equipment/[equipmentId]/details/_core/store";
import { GaugeProps } from "@/components/charts/Gauge";

const SUCTION_LINE_INITIAL_VALUES = {
  activeColor: "#1395ba",
  plotBandValueFrom: 20,
  plotBandValueTo: 40,
  current: 0,
  labels: [
    {
      key: "Suction line temp",
      value: 0,
      unit: "°F",
    },
    {
      key: "Superheat",
      value: 0,
      unit: "°F",
    },
  ],
  mainUnit: "PSI",
  max: 300,
  min: 0,
  title: "Suction Line",
};

export function SuctionLineGauge(props: { deviceId: string }) {
  const { deviceId } = props;
  const { selectedCircuit } = useDigitalGaugesStore((state) => ({
    selectedCircuit: state.circuit,
  }));

  const telemetryDataQuery = useQuery({
    queryKey: ["telemetry-gauges", deviceId, selectedCircuit],
    queryFn: () =>
      TelemetryService.getTelemetryForGauges({
        equipmentId: deviceId,
        selectedCircuit,
        from: DateTime.now().toUTC().minus({ days: 1 }).toISO(),
        to: DateTime.now().toUTC().toISO(),
      }),
  });

  const telemetryRecord = telemetryDataQuery.data;

  if (!telemetryRecord) {
    return <EmptyGauge gaugeType="suctionLine" />;
  }

  const radbKey = `radb-${selectedCircuit}` as keyof TSDB.TelemetryRecord;
  const oadbKey = `oadb-${selectedCircuit}` as keyof TSDB.TelemetryRecord;
  const oadbCelsius = telemetryRecord[oadbKey];

  let rangeFrom: number | undefined =
    telemetryRecord?.targetSuctionPressureLow ??
    SUCTION_LINE_INITIAL_VALUES.plotBandValueFrom;

  let rangeTo: number | undefined =
    telemetryRecord?.targetSuctionPressureHigh ??
    SUCTION_LINE_INITIAL_VALUES.plotBandValueTo;

  const oadbFahrenheit = oadbCelsius
    ? math.unit(oadbCelsius as number, "degC").toNumber("degF")
    : undefined;

  if (!telemetryRecord[radbKey] || !telemetryRecord[oadbKey]) {
    rangeFrom = undefined;
    rangeTo = undefined;
  }
  if (oadbFahrenheit && (oadbFahrenheit > 120 || oadbFahrenheit < 60)) {
    rangeFrom = undefined;
    rangeTo = undefined;
  }

  const spcKey = `spc-${selectedCircuit}` as keyof TSDB.TelemetryRecord;

  const sltcKey = `sltc-${selectedCircuit}` as keyof TSDB.TelemetryRecord;
  const suctionLineTemp = telemetryRecord[sltcKey];
  const sltcInFahrenheit = suctionLineTemp
    ? math.unit(suctionLineTemp as number, "degC").toNumber("degF")
    : undefined;

  const superheatKey =
    `SLCSuperHeat-${selectedCircuit}` as keyof TSDB.TelemetryRecord;
  const superheat = telemetryRecord[superheatKey];
  const superheatInFahrenheit = superheat
    ? math.unit(superheat as number, "deltaDegC").toNumber("deltaDegF")
    : undefined;

  const labels: GaugeProps["labels"] = [
    {
      key: "Suction line temp",
      value: sltcInFahrenheit,
      unit: "°F",
    },
    {
      key: "Superheat",
      value: superheatInFahrenheit,
      unit: "°F",
    },
  ];

  const agGaugeOptions: GaugeOptions = {
    type: "radial-gauge",
    value: (telemetryRecord[spcKey] as number) ?? 0,
    scale: {
      label: {
        enabled: true,
        color: SUCTION_LINE_INITIAL_VALUES.activeColor,
      },
      min: -20,
      max: 250,
    },
    bar: {
      fill: SUCTION_LINE_INITIAL_VALUES.activeColor,
    },
    secondaryLabel: {
      text: SUCTION_LINE_INITIAL_VALUES.mainUnit,
    },
    label: {
      color: SUCTION_LINE_INITIAL_VALUES.activeColor,
      fontWeight: "bold",
    },
    ...(rangeFrom && rangeTo
      ? {
          targets: [
            {
              value: rangeFrom,
              placement: "middle",
              shape: createTrapeziumRangeShape,
              fill: "rgba(0, 0, 0, 0.1)",
              stroke: "#000",
              strokeWidth: 2,
              size: rangeTo - rangeFrom,
            },
          ],
        }
      : {}),
  };

  return (
    <GaugeChart
      className="max-w-64"
      options={agGaugeOptions}
      title="Suction Line"
      labels={labels}
      unit={SUCTION_LINE_INITIAL_VALUES.mainUnit}
    />
  );
}
