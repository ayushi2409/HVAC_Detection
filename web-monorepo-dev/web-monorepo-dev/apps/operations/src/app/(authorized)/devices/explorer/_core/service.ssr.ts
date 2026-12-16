import type { ChartMapping } from "@nclarityai/contracts";

import { SsrHttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";

type MeasuresApiResponse = ChartMapping[keyof ChartMapping][];

export type MeasureItem = ChartMapping[keyof ChartMapping];

export class SsrChartsService {
  static async getMeasurements(options?: { sorted?: boolean }) {
    const response = await SsrHttpClient.client
      .get("v3/charts/measures", {
        searchParams: options?.sorted ? { sorted: "1" } : undefined,
      })
      .json<ApiResponse<MeasuresApiResponse>>();

    return response;
  }
}
