import { Equipment } from "@nclarityai/contracts";

import type {
  BuildingWithCustomerAndContact,
  GetAllBuildingsResponse,
  GetBuildingResponse,
} from "@/app/(private)/buildings/_core/client";
import { HttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";

export default class SsrBuildingsService {
  static async getAllBuildings() {
    const response = await HttpClient.client
      .get("v3/buildings")
      .json<GetAllBuildingsResponse>();

    return response.data;
  }

  static async getBuilding(
    id: string,
  ): Promise<BuildingWithCustomerAndContact> {
    const response = await HttpClient.client
      .get(`v3/buildings/${id}`)
      .json<GetBuildingResponse>();

    return response.data;
  }

  static async getEquipmentForBuilding(buildingId: string) {
    const response = await HttpClient.client
      .get(`v3/buildings/${buildingId}/equipment`)
      .json<ApiResponse<Equipment[]>>();

    return response.data;
  }
}
