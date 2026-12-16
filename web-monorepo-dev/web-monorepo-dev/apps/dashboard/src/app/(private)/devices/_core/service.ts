import {
  Building,
  Customer,
  Device,
  DeviceState,
  DeviceStatus,
  Equipment,
  EquipmentStatusRecord,
} from "@nclarityai/contracts";

import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

export type DeviceResponseData = Device & {
  equipment: Equipment & {
    building: Building & {
      customer: Customer;
    };
    statusRecord: EquipmentStatusRecord;
  };
  deviceId: string;
  type?: { id: string; name: string };
  gateway?: { id: string; deviceId: string } | null;
};

export class DeviceService {
  static async getAllForCurrentCorporate(
    state?: DeviceState,
  ): Promise<DeviceResponseData[]> {
    const searchParams = new URLSearchParams({
      isGateway: "0",
    });

    if (state) {
      searchParams.append("state", state);
    }

    const response = await WebHttpClient.client
      .get("v3/device", {
        searchParams,
      })
      .json<ApiResponse<DeviceResponseData[]>>();

    return response.data;
  }

  static async getDeviceStatus(deviceId: string): Promise<{
    status: DeviceStatus;
    lastRead: string | null;
    localIp: string | null;
    firmwareVersion: string | null;
    signalStrength: number | null;
  } | null> {
    const response = await WebHttpClient.client
      .get(`v3/device/${deviceId}/status`)
      .json<
        ApiResponse<{
          status: DeviceStatus;
          lastRead: string | null;
          localIp: string | null;
          firmwareVersion: string | null;
          signalStrength: number | null;
        } | null>
      >();

    return response.data;
  }
}
