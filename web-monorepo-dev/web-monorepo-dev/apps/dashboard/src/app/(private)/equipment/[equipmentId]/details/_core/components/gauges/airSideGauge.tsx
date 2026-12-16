"use client";

import { telemetryMath } from "@nclarity/shared";
import { GaugeChart, GaugeProps, type GaugeOptions } from "@nclarity/ui";
import { TSDB } from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import useGetEquipmentProfileQuery from "@/core/queries/equipmentProfile.queries";
import { getAirSideGaugesQuery } from "../../influxQueries";
import { TelemetryService } from "../../service";

export const AIR_SIDE_INITIAL_VALUES = {
  activeColor: "#A2B770",
  current: 0,
  labels: [
    {
      key: "Supply",
      value: 0,
      value2: 0,
      unit: "°F",
      unit2: "RH",
    },
    {
      key: "Return",
      value: 0,
      value2: 0,
      unit: "°F",
      unit2: "RH",
    },
    {
      key: "Outdoor",
      value: 0,
      value2: 0,
      unit: "°F",
      unit2: "RH",
    },
  ],
  mainUnit: "CFM",
  max: 300,
  min: 0,
  title: "Air Side",
};

function temperatureGuard(value: number | undefined) {
  if (value && (value < -150 || value > 150)) {
    return undefined;
  }

  return value;
}

function humidityGuard(value: number | undefined) {
  if (value && (value < 0 || value > 100)) {
    return undefined;
  }

  return value;
}

export function AirSideGauge(props: {
  deviceId: string;
  telemetryRecord: TSDB.TelemetryRecord;
}) {
  const { deviceId, telemetryRecord: telemetryRecordProp } = props;

  const fluxQuery = getAirSideGaugesQuery({
    equipmentId: deviceId,
  });

  const telemetryDataQuery = useQuery({
    queryKey: ["telemetry", "airSideGauge", deviceId],
    queryFn: () => TelemetryService.getTelemetryWithQuery(fluxQuery),
    initialData: [telemetryRecordProp],
    refetchInterval: 60000,
  });

  const searchParams = useSearchParams();
  const equipmentProfileId = searchParams.get("equipmentProfileId");
  const telemetryRecord = telemetryDataQuery?.data[0] ?? {};
  const equipmentProfileQuery = useGetEquipmentProfileQuery(
    equipmentProfileId ?? "",
  );

  if (equipmentProfileQuery.isLoading) {
    return null;
  }

  const systemTonnage = Number(
    equipmentProfileQuery.data?.data?.equipmentInfo?.System?.nominalTonnage ??
      "0",
  );

  const estAirflowKey = `estAirflow` as keyof TSDB.TelemetryRecord;
  const oadbKey = `oadb-1` as keyof TSDB.TelemetryRecord;
  const sadbKey = `sadb-1` as keyof TSDB.TelemetryRecord;
  const oarhKey = `oarh-1` as keyof TSDB.TelemetryRecord;
  const sarhKey = `sarh-1` as keyof TSDB.TelemetryRecord;
  const radbKey = `radb-1` as keyof TSDB.TelemetryRecord;
  const rarhKey = `rarh-1` as keyof TSDB.TelemetryRecord;

  const labels: GaugeProps["labels"] = [
    {
      key: "Supply",
      value: telemetryRecord[sadbKey]
        ? temperatureGuard(
            telemetryMath
              .unit(telemetryRecord[sadbKey] as number, "degC")
              .toNumber("degF"),
          )
        : undefined,
      value2: humidityGuard(telemetryRecord[sarhKey] as number),
      unit: "°F",
      unit2: "% RH",
    },
    {
      key: "Return",
      value: telemetryRecord[radbKey]
        ? temperatureGuard(
            telemetryMath
              .unit(telemetryRecord[radbKey] as number, "degC")
              .toNumber("degF"),
          )
        : undefined,
      value2: humidityGuard(telemetryRecord[rarhKey] as number),
      unit: "°F",
      unit2: "% RH",
    },
    {
      key: "Outdoor",
      value: telemetryRecord[oadbKey]
        ? temperatureGuard(
            telemetryMath
              .unit(telemetryRecord[oadbKey] as number, "degC")
              .toNumber("degF"),
          )
        : undefined,
      value2: humidityGuard(telemetryRecord[oarhKey] as number),
      unit: "°F",
      unit2: "% RH",
    },
  ];

  const agGaugeOptions: GaugeOptions = {
    type: "radial-gauge",
    value: (telemetryRecord[estAirflowKey] as number) ?? 0,
    scale: {
      label: {
        enabled: true,
        color: AIR_SIDE_INITIAL_VALUES.activeColor,
      },
      min: 0,
      max: systemTonnage * 400,
    },
    bar: {
      fill: AIR_SIDE_INITIAL_VALUES.activeColor,
    },
    secondaryLabel: {
      text: AIR_SIDE_INITIAL_VALUES.mainUnit,
    },
    label: {
      color: AIR_SIDE_INITIAL_VALUES.activeColor,
      fontWeight: "bold",
    },
  };

  return (
    <GaugeChart
      className="min-w-64"
      options={agGaugeOptions}
      title="Air Side"
      labels={labels}
      unit={AIR_SIDE_INITIAL_VALUES.mainUnit}
    />
  );
}
