import { ApiResponse } from "@nclarity/shared";
import { xEquipmentProfiles } from "@nclarityai/contracts";

import { WebHttpClient } from "@/core/services/service";

export default class SystemProfileService {
  static async getAllProfiles(
    version?: string,
  ): Promise<xEquipmentProfiles.SystemProfile[]> {
    const searchParams = new URLSearchParams();

    if (version) {
      searchParams.append("version", version);
    }

    const result = await WebHttpClient.client
      .get("v3/system-profile", {
        searchParams,
      })
      .json<ApiResponse<xEquipmentProfiles.SystemProfile[]>>();

    return result.data;
  }
}
