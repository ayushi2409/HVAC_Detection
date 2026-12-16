import { HttpClient } from "@/core/services/client";
import { ApiResponse } from "@/core/types";
import { SensorQualityRecord } from "./components/columns";
import {
  SENSOR_ABSENT_IN_WINDOW,
  SensorQualityRecordsResponse,
  SensorQualityResponse,
} from "./sensorQuality.api";

export type GetMissingSensorFieldsParams = {
  buildingIds: string[];
  // "YYYY-MM-DD"
  startDate?: string;
  endDate?: string;
};

export type GetDeviceRecordsParams = {
  deviceId: string;
  numberOfCircuit: number;
  // "YYYY-MM-DD"
  startDate?: string;
  endDate?: string;
};

export type DeviceRecord = {
  timestamp: string;
  fields: string[];
};

export class SensorQualityService {
  // Uses the same `buildingId` query params as the devices audit endpoint.
  static async getMissingSensorFields({
    buildingIds,
    startDate,
    endDate,
  }: GetMissingSensorFieldsParams): Promise<SensorQualityRecord[]> {
    // Don't make API call if no building IDs are provided
    if (!buildingIds || buildingIds.length === 0) {
      return [];
    }

    const searchParams = new URLSearchParams();

    // Add each building ID as a separate buildingId parameter
    buildingIds.forEach((id) => {
      searchParams.append("buildingId", id);
    });

    if (startDate) {
      searchParams.append("startDate", startDate);
    }

    if (endDate) {
      searchParams.append("endDate", endDate);
    }

    const response = await HttpClient.client
      .get("v3/aifaults/sensor-quality", {
        searchParams,
        timeout: 60000,
      })
      .json<ApiResponse<SensorQualityResponse>>();

    return Object.entries(response.data ?? {}).map(([deviceId, info]) => {
      const monitoredFields = Object.entries(info.monitored_fields ?? {});

      return {
        name: info.name,
        deviceId,
        numberOfCircuit: info.number_of_circuit,
        totalRecords: info.telemetry_record_count,
        nullFields: monitoredFields
          .filter(
            (entry): entry is [string, number] =>
              typeof entry[1] === "number" && entry[1] > 0,
          )
          .map(([field, count]) => ({ field, count })),
        sensorAbsentFields: monitoredFields
          .filter(([, value]) => value === SENSOR_ABSENT_IN_WINDOW)
          .map(([field]) => field),
      };
    });
  }

  // Detailed records for a single device (expanded row). Sends the same date
  // params (when selected) plus the deviceId and numberOfCircuit.
  static async getDeviceRecords({
    deviceId,
    numberOfCircuit,
    startDate,
    endDate,
  }: GetDeviceRecordsParams): Promise<DeviceRecord[]> {
    if (!deviceId) {
      return [];
    }

    const searchParams = new URLSearchParams();

    searchParams.append("deviceId", deviceId);
    searchParams.append("numberOfCircuit", String(numberOfCircuit));

    if (startDate) {
      searchParams.append("startDate", startDate);
    }

    if (endDate) {
      searchParams.append("endDate", endDate);
    }

    const response = await HttpClient.client
      .get("v3/aifaults/sensor-quality/records", {
        searchParams,
        timeout: 60000,
      })
      .json<ApiResponse<SensorQualityRecordsResponse>>();

    // The API returns an object keyed by timestamp, each mapping to the list
    // of fields that were null at that time.
    return Object.entries(response.data ?? {}).map(([timestamp, fields]) => ({
      timestamp,
      fields: fields ?? [],
    }));
  }
}
