import { DeviceType, DeviceTypeCapabilities } from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/client";
import { ApiResponse } from "@/core/types";

export class DeviceTypesService {
  static async getDeviceTypes() {
    const response = await HttpClient.client
      .get("v3/device/type")
      .json<ApiResponse<DeviceType[]>>();

    const result = response.data.map((type) => ({
      ...type,
      capabilities: type.capabilities as DeviceTypeCapabilities,
    }));

    return result;
  }

  static async createDeviceType(data: {
    name: string;
    iotCentralTemplateId: string;
    description?: string;
  }) {
    const response = await HttpClient.client
      .post("v3/device/type", {
        json: data,
      })
      .json<ApiResponse<DeviceType>>();

    return response.data;
  }
}
