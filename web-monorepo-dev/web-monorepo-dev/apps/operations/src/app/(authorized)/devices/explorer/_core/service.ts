import { type ChartMapping } from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/client";
import { ApiResponse } from "@/core/types";

export class ChartService {
  static async getMeasurements() {
    const response = await HttpClient.client
      .get("v3/charts/measures")
      .json<ApiResponse<ChartMapping>>();

    return response.data;
  }
}
