import { ApiResponse } from "@nclarity/shared";
import { xEquipmentProfiles } from "@nclarityai/contracts";

import { WebHttpClient } from "@/core/services/service";

export class RefrigerantsService {
  static async getRefrigerantById(
    refrigerantId: number,
  ): Promise<xEquipmentProfiles.Refrigerant> {
    const response = await WebHttpClient.client
      .get(`v3/refrigerants/${refrigerantId}`)
      .json<ApiResponse<xEquipmentProfiles.Refrigerant>>();

    return response.data;
  }

  static async getRefrigerantList(): Promise<xEquipmentProfiles.Refrigerant[]> {
    const response = await WebHttpClient.client
      .get("v3/refrigerants")
      .json<ApiResponse<xEquipmentProfiles.Refrigerant[]>>();

    return response.data;
  }
}
