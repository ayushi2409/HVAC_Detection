import { DeviceInitialConfig, DeviceType } from "@nclarityai/contracts";

import { SsrHttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";

export class SsrDeviceConfigService extends SsrHttpClient {
  static async getAllDeviceConfigRecords() {
    const response = await SsrHttpClient.client
      .get("v3/config", {
        cache: "default",
      })
      .json<ApiResponse<DeviceInitialConfig[]>>();

    return response.data;
  }

  static async getDeviceConfigRecord(deviceConfigId: string) {
    const response = await SsrHttpClient.client
      .get(`v3/config/${deviceConfigId}`, {
        cache: "default",
        searchParams: new URLSearchParams({ mode: "unserialized" }),
      })
      .json<ApiResponse<DeviceInitialConfig>>();

    return response.data;
  }
}

export class SsrDeviceTypeService extends SsrHttpClient {
  static async getAllDeviceTypes() {
    const response = await SsrHttpClient.client
      .get("v3/device/type")
      .json<ApiResponse<DeviceType[]>>();

    return response.data;
  }
}
