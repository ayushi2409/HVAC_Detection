import {
  TelemetryCalculatedValues,
  TelemetryData,
  TelemetryTargetCalculatedValues,
} from "@nclarityai/contracts";

import {
  ChartDataCoolingCallColor,
  ChartDataHeatingCallColor,
  ChartDataNoCallColor,
} from "@/core/types";

export type TelemetryRecord = TelemetryData &
  TelemetryCalculatedValues &
  TelemetryTargetCalculatedValues;

export type MeasuresRecord = Record<
  keyof TelemetryRecord,
  [number, number | null][]
> & {
  mawb?: [number, number | null][];
  kbtuhLatent?: [number, number | null][];
  kbtuhSensible?: [number, number | null][];
  kbtuhTotal?: [number, number | null][];
  kwatts?: [number, number | null][];
  spaceTemp?: [number, number | null][];
  humidity?: [number, number | null][];
  thermostat_spaceTemp?: [number, number | null][];
  thermostat_humidity?: [number, number | null][];
  thermostat_heatSetting?: [number, number | null][];
  thermostat_coolSetting?: [number, number | null][];
};

export type CallDataTuple = [
  number, // timestamp
  ChartDataNoCallColor | ChartDataCoolingCallColor | ChartDataHeatingCallColor,
];
