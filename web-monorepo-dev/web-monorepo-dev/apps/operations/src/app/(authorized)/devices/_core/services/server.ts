import type { Device } from "@nclarityai/contracts";

import { EquipmentFilterParams } from "@/app/(authorized)/devices/_core/queries/useGetAllEquipment";
import { SsrHttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";
import {
  GetAllDeviceResponse,
  GetAllDeviceResponseData,
  GetAllEquipmentResponse,
  GetAllEquipmentResponseData,
  type DeviceWithEquipment,
  type PaginatedDeviceParams,
  type PaginatedDeviceResponse,
} from "./client";

export default class SsrEquipmentService extends SsrHttpClient {
  static async getAllEquipment(
    filters?: EquipmentFilterParams,
  ): Promise<GetAllEquipmentResponseData> {
    const searchParams = new URLSearchParams();

    if (filters && filters.excludes) {
      searchParams.append("excludes", filters.excludes.join(","));
    }

    const response = await SsrEquipmentService.client
      .get("v3/equipment/all", {
        searchParams,
      })
      .json<GetAllEquipmentResponse>();

    return response.data;
  }

  static async getEquipmentByDeviceId(params: {
    deviceId: string;
  }): Promise<GetAllEquipmentResponseData | null> {
    const response = await SsrHttpClient.client
      .get(`v3/equipment/device/${params.deviceId}`)
      .json<ApiResponse<GetAllEquipmentResponseData>>();

    return response.data ?? null;
  }
}

export class SsrDeviceService extends SsrHttpClient {
  static async getAllDevices() {
    const response = await SsrHttpClient.client
      .get("v3/device/all")
      .json<GetAllDeviceResponse>();

    return response.data;
  }

  static async getAllDevicesPaginated(
    params: PaginatedDeviceParams,
  ): Promise<{ data: GetAllDeviceResponseData[]; lastRow: number }> {
    const searchParams = new URLSearchParams({
      startRow: params.startRow.toString(),
      endRow: params.endRow.toString(),
    });

    if (params.sortModel && params.sortModel.length > 0) {
      searchParams.set("sortModel", JSON.stringify(params.sortModel));
    }

    if (params.filterModel && Object.keys(params.filterModel).length > 0) {
      searchParams.set("filterModel", JSON.stringify(params.filterModel));
    }

    if (params.search) {
      searchParams.set("search", params.search);
    }

    const response = await SsrHttpClient.client
      .get("v3/device/all", { searchParams, cache: "no-store" })
      .json<PaginatedDeviceResponse>();

    return { data: response.data, lastRow: response.lastRow };
  }

  static async getDeviceById(params: {
    deviceId: string;
  }): Promise<Device | null> {
    const response = await SsrHttpClient.client
      .get(`v3/device/${params.deviceId}`)
      .json<ApiResponse<Device>>();

    return response.data ?? null;
  }

  static async getDeviceByDeviceFriendlyId(params: {
    deviceFriendlyId: string;
  }): Promise<DeviceWithEquipment | null> {
    const response = await SsrHttpClient.client
      .get(`v3/device/${params.deviceFriendlyId}`)
      .json<ApiResponse<DeviceWithEquipment>>();

    return response.data ?? null;
  }
}
