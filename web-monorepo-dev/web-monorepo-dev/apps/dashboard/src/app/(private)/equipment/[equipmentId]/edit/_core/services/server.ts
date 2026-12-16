import type { xEquipmentProfiles } from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";

export class SsrEquipmentProfileService {
  static async getEquipmentProfile(
    equipmentProfileId: string,
  ): Promise<xEquipmentProfiles.EquipmentProfile> {
    const result = await HttpClient.client
      .get(`v3/equipment-profile/${equipmentProfileId}`)
      .json<ApiResponse<xEquipmentProfiles.EquipmentProfile>>();

    return result.data;
  }
}
