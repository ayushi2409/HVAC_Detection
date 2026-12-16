import type { SupportAccessRecord } from "@nclarityai/contracts";

import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

export class SupportAccessService {
  // Scoped server-side to the session's own account.
  static async getAccessRecords(): Promise<SupportAccessRecord[]> {
    const response = await WebHttpClient.client
      .get("v3/account/access-records")
      .json<ApiResponse<SupportAccessRecord[]>>();

    return response.data;
  }
}
