import { ApiResponse } from "@nclarity/shared";
import { xEquipmentProfiles } from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/SsrService";

export class SsrRefrigerantsService {
  static async getRefrigerantList() {
    const response = await HttpClient.client
      .get("v3/refrigerants")
      .json<ApiResponse<xEquipmentProfiles.Refrigerant[]>>();

    return response.data;
  }

  static async getRefrigerantById(refrigerantId: number) {
    const response = await HttpClient.client
      .get(`v3/refrigerants/${refrigerantId}`)
      .json<ApiResponse<xEquipmentProfiles.Refrigerant>>();

    return response.data;
  }
}
