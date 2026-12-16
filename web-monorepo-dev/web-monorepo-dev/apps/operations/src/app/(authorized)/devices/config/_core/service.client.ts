import {
  Building,
  Customer,
  Device,
  DeviceInitialConfig,
  DeviceType,
  Equipment,
  EquipmentProfile,
} from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/client";
import { ApiResponse } from "@/core/types";

type Corporate = {
  companyName: string;
};

export type GetDeviceDetailsResponse = Device & {
  equipment?: Equipment & {
    building: Building & {
      customer: Customer & {
        corporate: Corporate;
      };
    };
  };
  profile?: EquipmentProfile;
};

export type GetDeviceInitialConfigResponse = DeviceInitialConfig & {
  circuit: number;
  phase: number;
  voltage: number;
  frequency: number;
};

export class DevicesConfigService extends HttpClient {
  static async getDeviceDetails(deviceId: string) {
    const response = await HttpClient.client
      .get(`v3/device/${deviceId}`, {
        timeout: 60000,
      })
      .json<ApiResponse<GetDeviceDetailsResponse>>();

    return response.data;
  }

  static async getAllDeviceConfigRecords(search: string) {
    const response = await HttpClient.client
      .get(`v3/config?search=${search}`, {
        timeout: 60000,
      })
      .json<ApiResponse<DeviceInitialConfig[]>>();

    return response.data;
  }

  static async getDeviceConfigRecord(deviceConfigId: string) {
    const response = await HttpClient.client
      .get(`v3/config/${deviceConfigId}`, {
        searchParams: {
          mode: "unserialized",
        },
      })
      .json<ApiResponse<GetDeviceInitialConfigResponse>>();

    return response.data;
  }

  static async updateDeviceConfigRecord(
    deviceConfigId: string,
    data: Partial<DeviceInitialConfig>,
  ) {
    const response = await HttpClient.client
      .patch(`v3/config/${deviceConfigId}`, {
        json: data,
      })
      .json<ApiResponse<DeviceInitialConfig>>();

    return response.data;
  }
}

export class DeviceTypeService extends HttpClient {
  static async getAllDeviceTypes() {
    const response = await HttpClient.client
      .get("v3/device/type")
      .json<ApiResponse<DeviceType[]>>();

    return response.data;
  }
}
