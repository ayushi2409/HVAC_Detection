import type { TSDB } from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/client";
import { ApiResponse } from "@/core/types";

export class DevicesAuditService {
  static async getLastDataPoint(buildingIds: string[]) {
    // Don't make API call if no building IDs are provided
    if (!buildingIds || buildingIds.length === 0) {
      return [];
    }

    const searchParams = new URLSearchParams();

    // Add each building ID as a separate buildingId parameter
    buildingIds.forEach((id) => {
      searchParams.append("buildingId", id);
    });

    const response = await HttpClient.client
      .get("v3/telemetry/last", {
        searchParams,
        timeout: 60000,
      })
      .json<ApiResponse<TSDB.TelemetryRecord[]>>();

    return response.data;
  }
}
