import { TSDB } from "@nclarityai/contracts";

import { SsrHttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";

export class SsrDevicesAuditService extends SsrHttpClient {
  static async getLastDataPoint(buildingIds: string[]) {
    // Don't make API call if no building IDs are provided
    if (!buildingIds || buildingIds.length === 0) {
      return [];
    }

    const queryParams = new URLSearchParams();

    // Add each building ID as a separate buildingId parameter
    buildingIds.forEach((id) => {
      queryParams.append("buildingId", id);
    });

    const response = await this.client("v3/telemetry/last", {
      searchParams: queryParams,
      timeout: 30000,
    }).json<ApiResponse<TSDB.TelemetryRecord[]>>();

    return response.data;
  }
}
