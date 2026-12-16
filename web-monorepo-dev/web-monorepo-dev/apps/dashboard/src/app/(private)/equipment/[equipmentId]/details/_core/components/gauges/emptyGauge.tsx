"use client";

import { GaugeChart, type GaugeOptions } from "@nclarity/ui";

export const INITIAL_DATA_DIGITAL_GAUGE = {
  suctionLine: {
    activeColor: "#1395ba",
    current: 0,
    labels: [
      {
        key: "Suction line temp",
        value: undefined,
        unit: "°F",
      },
      {
        key: "Superheat",
        value: undefined,
        unit: "°F",
      },
    ],
    mainUnit: "PSI",
    max: 300,
    min: 0,
    title: "Suction Line",
  },
  liquidLine: {
    activeColor: "#C74D43",
    current: 0,
    labels: [
      {
        key: "Liquid line temp",
        value: undefined,
        unit: "°F",
      },
      {
        key: "Subcool",
        value: undefined,
        unit: "°F",
      },
    ],
    mainUnit: "PSI",
    max: 300,
    min: 0,
    title: "Liquid Line",
  },
  airSide: {
    activeColor: "#A2B770",
    current: 0,
    labels: [
      {
        key: "Supply",
        value: undefined,
        value2: undefined,
        unit: "°F",
        unit2: "RH",
      },
      {
        key: "Return",
        value: undefined,
        value2: undefined,
        unit: "°F",
        unit2: "RH",
      },
      {
        key: "Outdoor",
        value: undefined,
        value2: undefined,
        unit: "°F",
        unit2: "RH",
      },
    ],
    mainUnit: "CFM",
    max: 300,
    min: 0,
    title: "Air Side",
  },
};

export function EmptyGauge(props: {
  gaugeType: "suctionLine" | "liquidLine" | "airSide";
}) {
  const { gaugeType } = props;
  const digitalGaugesData =
    INITIAL_DATA_DIGITAL_GAUGE[
      gaugeType as keyof typeof INITIAL_DATA_DIGITAL_GAUGE
    ];

  const agGaugeOptions: GaugeOptions = {
    type: "radial-gauge",
    value: digitalGaugesData.current,
    scale: {
      min: digitalGaugesData.min,
      max: digitalGaugesData.max,
      label: {
        enabled: true,
        color: digitalGaugesData.activeColor,
        spacing: 10,
      },
    },
    bar: {
      fill: digitalGaugesData.activeColor,
    },
    label: {
      color: digitalGaugesData.activeColor,
      fontWeight: "bold",
    },
    secondaryLabel: {
      text: digitalGaugesData.mainUnit,
    },
  };

  return (
    <GaugeChart
      options={agGaugeOptions}
      title={digitalGaugesData.title}
      labels={digitalGaugesData.labels}
      unit={digitalGaugesData.mainUnit}
    />
  );
}
