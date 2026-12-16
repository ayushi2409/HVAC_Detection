import { ApiResponse } from "@nclarity/shared";
import { CompositeRule } from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/SsrService";
import type {
  AlertHistoryResponse,
  SeveritySummaryResponse,
} from "@/core/services/alerts.service";

export class SsrAlertsService {
  static async getSeveritySummary() {
    const response = await HttpClient.client
      .get("v3/alerts/severity-summary")
      .json<SeveritySummaryResponse>();

    return response.data;
  }

  static async getAlertsHistoryForCorporate(params: {
    skip: number;
    limit: number;
    pulseId?: string;
  }): Promise<AlertHistoryResponse> {
    const response = await HttpClient.client
      .get(`v3/alerts/history`, {
        searchParams: params.pulseId
          ? {
              deviceFriendlyId: params.pulseId,
              skip: params.skip ?? 0,
              limit: params.limit,
            }
          : {
              skip: params.skip ?? 0,
              limit: params.limit,
            },
        timeout: 120000,
      })
      .json<AlertHistoryResponse>();

    return response;
  }
}

export class SsrCustomInsightsService {
  static async getRule(ruleId: string) {
    const response = await HttpClient.client
      .get(`v3/rules/${ruleId}`)
      .json<ApiResponse<CompositeRule>>();

    return response.data;
  }

  static async getRules() {
    const response = await HttpClient.client
      .get("v3/rules")
      .json<ApiResponse<CompositeRule[]>>();

    return response.data;
  }
}
