import {
  TelemetryCalculatedValues,
  TelemetryData,
} from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/client";
import { ApiResponse } from "@/core/types";

export type CalculatedValues = {
  charts: TelemetryCalculatedValues[];
  insights: TelemetryCalculatedValues[];
};

export class DeviceSimulationService {
  static async sendData(data: {
    equipmentId: string;
    telemetry: TelemetryData[];
  }) {
    const response = await HttpClient.client
      .post("v3/device-simulation", {
        json: data,
      })
      .json<ApiResponse>();

    return response.data;
  }

  static async getCalculatedValues(payload: {
    equipmentId: string;
    telemetry: TelemetryData[];
  }): Promise<CalculatedValues> {
    const response = await HttpClient.client
      .post("v3/device-simulation/calculate", {
        json: payload,
      })
      .json<ApiResponse<CalculatedValues>>();

    return response.data;
  }
}
