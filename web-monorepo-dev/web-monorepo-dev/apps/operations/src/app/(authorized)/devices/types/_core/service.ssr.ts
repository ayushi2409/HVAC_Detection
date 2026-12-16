import { DeviceType } from "@nclarityai/contracts";

import { SsrHttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";

export class SsrDeviceTypesService {
  static async getDeviceTypes() {
    const response = await SsrHttpClient.client
      .get("v3/device/type")
      .json<ApiResponse<DeviceType[]>>();

    return response.data;
  }
}
