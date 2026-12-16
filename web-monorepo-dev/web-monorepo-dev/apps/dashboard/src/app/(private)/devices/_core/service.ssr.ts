import {
  Building,
  Customer,
  Device,
  DeviceState,
  Equipment,
  EquipmentStatusRecord,
} from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";

export type DeviceResponseData = Device & {
  equipment: Equipment & {
    building: Building & {
      customer: Customer;
    };
    statusRecord: EquipmentStatusRecord;
  };
};

export class SsrDeviceService {
  static async getAllForCurrentCorporate(
    state?: DeviceState,
  ): Promise<DeviceResponseData[]> {
    const searchParams = new URLSearchParams();

    if (state) {
      searchParams.append("state", state);
    }

    const response = await HttpClient.client
      .get("v3/device", {
        searchParams,
      })
      .json<ApiResponse<DeviceResponseData[]>>();

    return response.data;
  }
}
