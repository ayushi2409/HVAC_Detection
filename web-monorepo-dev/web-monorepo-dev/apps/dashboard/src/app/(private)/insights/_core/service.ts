import { CompositeRule } from "@nclarityai/contracts";

import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

export type GetRulesResponseData = CompositeRule[];
export type GetRulesResponse = ApiResponse<GetRulesResponseData>;

export class CustomInsightsService {
  static async createCustomInsight(
    payload: Partial<CompositeRule>,
  ): Promise<ApiResponse<CompositeRule>> {
    const response = await WebHttpClient.client
      .post("v3/rules", { json: payload })
      .json<ApiResponse<CompositeRule>>();

    return response;
  }

  static async getRules(): Promise<GetRulesResponseData> {
    const response = await WebHttpClient.client
      .get("v3/rules")
      .json<GetRulesResponse>();

    return response.data;
  }

  static async deleteRule(id: string): Promise<ApiResponse<void>> {
    const response = await WebHttpClient.client
      .delete(`v3/rules/${id}`)
      .json<ApiResponse<void>>();

    return response;
  }

  static async getRule(ruleId: string): Promise<CompositeRule> {
    const response = await WebHttpClient.client
      .get(`v3/rules/${ruleId}`)
      .json<ApiResponse<CompositeRule>>();

    return response.data;
  }

  static async updateRule(input: {
    ruleId: string;
    payload: CompositeRule;
  }): Promise<CompositeRule> {
    const response = await WebHttpClient.client
      .patch(`v3/rules/${input.ruleId}`, {
        json: input.payload,
      })
      .json<ApiResponse<CompositeRule>>();

    return response.data;
  }

  static async assignRuleToEquipment(input: {
    ruleId: string;
    equipmentId: string;
    isActive: boolean;
  }): Promise<ApiResponse<void>> {
    const response = await WebHttpClient.client
      .put(`v3/rules/assign`, {
        json: {
          ruleSetId: input.ruleId,
          equipmentId: input.equipmentId,
          isActive: input.isActive,
        },
      })
      .json<ApiResponse<void>>();

    return response;
  }

  static async getRulesPaginated(
    take: number,
    cursor?: string,
  ): Promise<GetRulesResponse> {
    const response = await WebHttpClient.client
      .get("v3/rules", {
        searchParams: new URLSearchParams({
          take: take.toString(),
          cursor: cursor ?? "",
        }),
      })
      .json<ApiResponse<GetRulesResponse>>();

    return response.data;
  }

  static async resolveAlertsByRuleId(ruleId: string): Promise<CompositeRule> {
    const response = await WebHttpClient.client
      .post(`v3/rules/${ruleId}/resolve`, {
        timeout: 60000,
      })
      .json<ApiResponse<CompositeRule>>();

    return response.data;
  }
}
