import type { ChartMapping } from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";

type ChartMeasuresResponse<T extends boolean = true> = T extends true
  ? ChartMapping[keyof ChartMapping][]
  : ChartMapping;

export class SsrChartsService {
  static async getChartMeasures<T extends boolean = true>(
    params: { sorted: boolean } = { sorted: true },
  ) {
    const response = await HttpClient.client
      .get(`v3/charts/measures`, {
        searchParams: {
          sorted: params.sorted ? "1" : "0",
        },
      })
      .json<ApiResponse<ChartMeasuresResponse<T>>>();

    return response.data;
  }
}
