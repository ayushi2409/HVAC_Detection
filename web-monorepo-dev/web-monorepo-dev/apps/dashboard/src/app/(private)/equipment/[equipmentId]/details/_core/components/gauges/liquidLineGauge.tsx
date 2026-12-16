"use client";

import { telemetryMath as math } from "@nclarity/shared";
import {
  GaugeChart,
  createTrapeziumRangeShape,
  type GaugeOptions,
} from "@nclarity/ui";
import { TSDB, xEquipmentProfiles } from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";

import { EmptyGauge } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/gauges/emptyGauge";
import { GaugeProps } from "@/components/charts/Gauge";
import { TelemetryService } from "../../service";
import { useDigitalGaugesStore } from "../../store";

const LIQUID_LINE_INITIAL_VALUES = {
  activeColor: "#C74D43",
  plotBandValueFrom: 20,
  plotBandValueTo: 40,
  current: 0,
  labels: [
    { key: "Liquid line temp", value: 0, unit: "°F" },
    {
      key: "Subcool",
      value: 0,
      unit: "°F",
    },
  ],
  mainUnit: "PSI",
  max: 1,
  min: 0,
  title: "Liquid Line",
};

export function LiquidLineGauge(props: {
  deviceId: string;
  refrigerant: xEquipmentProfiles.Refrigerant;
}) {
  const { deviceId, refrigerant } = props;

  const { selectedCircuit } = useDigitalGaugesStore((state) => ({
    selectedCircuit: state.circuit,
  }));

  const telemetryDataQuery = useQuery({
    queryKey: ["telemetry-gauges", deviceId, selectedCircuit],
    queryFn: () =>
      TelemetryService.getTelemetryForGauges({
        equipmentId: deviceId,
        selectedCircuit,
      }),
  });

  const telemetryRecord = telemetryDataQuery?.data;

  if (!telemetryRecord) {
    return <EmptyGauge gaugeType="liquidLine" />;
  }

  const radbKey = `radb-${selectedCircuit}` as keyof TSDB.TelemetryRecord;
  const oadbKey = `oadb-${selectedCircuit}` as keyof TSDB.TelemetryRecord;
  const oadbCelsius = telemetryRecord[oadbKey];

  let rangeFrom: number | undefined =
    telemetryRecord?.targetLiquidPressureLow ??
    LIQUID_LINE_INITIAL_VALUES.plotBandValueFrom;

  let rangeTo: number | undefined =
    telemetryRecord?.targetLiquidPressureHigh ??
    LIQUID_LINE_INITIAL_VALUES.plotBandValueTo;

  const oadbInFahrenheit = oadbCelsius
    ? math.unit(oadbCelsius as number, "degC").toNumber("degF")
    : undefined;

  if (!telemetryRecord[radbKey] || !telemetryRecord[oadbKey]) {
    rangeFrom = undefined;
    rangeTo = undefined;
  } else if (
    oadbInFahrenheit &&
    (oadbInFahrenheit > 120 || oadbInFahrenheit < 60)
  ) {
    rangeFrom = undefined;
    rangeTo = undefined;
  }

  const llpcKey = `llpc-${selectedCircuit}` as keyof TSDB.TelemetryRecord;
  const lltcKey = `lltc-${selectedCircuit}` as keyof TSDB.TelemetryRecord;

  const liquidLineTemp = telemetryRecord[lltcKey];

  const lltcInFahrenheit = liquidLineTemp
    ? math.unit(liquidLineTemp as number, "degC").toNumber("degF")
    : undefined;
  const subcoolKey =
    `LLCSubCooling-${selectedCircuit}` as keyof TSDB.TelemetryRecord;
  const subcool = telemetryRecord[subcoolKey];
  const subcoolInFahrenheit = subcool
    ? math.unit(subcool as number, "deltaDegC").toNumber("deltaDegF")
    : undefined;

  const labels: GaugeProps["labels"] = [
    {
      key: "Liquid line temp",
      value: lltcInFahrenheit,
      unit: "°F",
    },
    {
      key: "Subcool",
      value: subcoolInFahrenheit,
      unit: "°F",
    },
  ];

  const agGaugeOptions: GaugeOptions = {
    type: "radial-gauge",
    value: (telemetryRecord[llpcKey] as number) ?? 0,
    scale: {
      label: {
        enabled: true,
        color: LIQUID_LINE_INITIAL_VALUES.activeColor,
        spacing: 10,
      },
      min: 0,
      max: refrigerant.limHi,
    },
    bar: {
      fill: LIQUID_LINE_INITIAL_VALUES.activeColor,
    },
    secondaryLabel: {
      text: LIQUID_LINE_INITIAL_VALUES.mainUnit,
    },
    label: {
      color: LIQUID_LINE_INITIAL_VALUES.activeColor,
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
      title="Liquid Line"
      labels={labels}
      unit={LIQUID_LINE_INITIAL_VALUES.mainUnit}
    />
  );
}
