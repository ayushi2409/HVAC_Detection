import {
  Building,
  Customer,
  Device,
  DeviceStatus,
  Equipment,
  EquipmentStatusRecord,
} from "@nclarityai/contracts";

import { HttpClient } from "../core/client";
import { ApiResponse } from "../core/types";

export type DeviceResponseData = Device & {
  equipment: Equipment & {
    building: Building & {
      customer: Customer;
    };
    statusRecord: EquipmentStatusRecord;
  };
};

export class DeviceService {
  static async getDeviceStatus(deviceId: string): Promise<{
    status: DeviceStatus;
    lastRead: string | null;
    localIp: string | null;
    firmwareVersion: string | null;
    signalStrength: number | null;
    mac: string | null;
  } | null> {
    const response = await HttpClient.client
      .get(`v3/device/${deviceId}/status`)
      .json<
        ApiResponse<{
          status: DeviceStatus;
          lastRead: string | null;
          localIp: string | null;
          firmwareVersion: string | null;
          signalStrength: number | null;
          mac: string | null;
        } | null>
      >();

    return response.data;
  }
}
