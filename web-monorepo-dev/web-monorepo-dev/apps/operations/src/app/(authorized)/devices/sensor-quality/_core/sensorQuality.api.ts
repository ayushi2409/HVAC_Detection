/* eslint-disable camelcase */

export const SENSOR_ABSENT_IN_WINDOW = "NO_DATA_IN_WINDOW";

export type SensorQualityMonitoredFieldValue =
  | number
  | typeof SENSOR_ABSENT_IN_WINDOW;

export interface SensorQualityDeviceResponse {
  name: string;
  number_of_circuit: number;
  telemetry_record_count: number;
  monitored_fields: Record<string, SensorQualityMonitoredFieldValue>;
}

export type SensorQualityResponse = Record<string, SensorQualityDeviceResponse>;

export type SensorQualityRecordsResponse = Record<string, string[]>;
