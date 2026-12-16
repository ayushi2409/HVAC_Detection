import {
  Alert,
  Building,
  CompositeRule,
  Customer,
  Equipment,
  RuleBasedCondition,
  type TSDB,
} from "@nclarityai/contracts";

import { ApiResponse } from "../types";
import { WebHttpClient } from "./service";

export type AlertWithRuleSet = Alert & { ruleset: CompositeRule };
export type Alerts = AlertWithRuleSet[];

export type SeveritySummary = {
  accountId: number;
  summary: {
    _id: RuleBasedCondition;
    alertSeverity: RuleBasedCondition;
    countOfPulseIds: number;
    pulseIds: string[];
  }[];
};
export type SeveritySummaryResponse = ApiResponse<SeveritySummary>;

export type AlertHistoryResponseData = TSDB.QlAlertRow & {
  ruleset: CompositeRule;
  equipment: Equipment & { building: Building & { customer: Customer } };
};
export type AlertHistoryResponse = {
  data: AlertHistoryResponseData[];
  status: string;
  count?: number;
  skip?: number;
};

export type ListAlertByPulseId = Omit<Alert, "history"> & {
  rule: CompositeRule;
};
export type ListAlertByPulseIdResponse = ApiResponse<ListAlertByPulseId[]>;

export type AlertHistoryByAlertId = TSDB.QlAlertRow & {
  rule: CompositeRule;
};
export type AlertHistoryByAlertIdResponse = {
  data: AlertHistoryByAlertId[];
  status: string;
  count: number;
  skip: number;
};

export class AlertsService {
  static async getAlertHistoryByAlertId(params: {
    equipmentId: string;
    ruleId: string;
    alertId: string;
    skip: number;
    limit: number;
  }): Promise<AlertHistoryByAlertIdResponse> {
    const response = await WebHttpClient.client
      .get(`v3/alerts/${params.alertId}/history`, {
        searchParams: {
          skip: params.skip ?? 0,
          limit: params.limit,
          ruleId: params.ruleId,
          equipmentId: params.equipmentId,
        },
      })
      .json<AlertHistoryByAlertIdResponse>();

    return response;
  }
  static async getSeveritySummaryForCorporate(): Promise<SeveritySummary> {
    const response = await WebHttpClient.client
      .get("v3/alerts/severity-summary")
      .json<SeveritySummaryResponse>();

    return response.data;
  }

  static async getAlertsHistoryForCorporate(params: {
    skip: number;
    limit: number;
    equipmentId?: string;
  }): Promise<AlertHistoryResponse> {
    const response = await WebHttpClient.client
      .get(`v3/alerts/history`, {
        searchParams: params.equipmentId
          ? {
              equipmentId: params.equipmentId,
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

  static async shareAllAlerts(equipmentId: string, email: string) {
    const response = await WebHttpClient.client
      .patch("v3/alerts/review", {
        json: {
          email,
          equipmentId,
        },
      })
      .json<ApiResponse<AlertWithRuleSet>>();

    return response.data;
  }

  static async reviewAlert(params: {
    alertId: string;
    equipmentId: string;
    ruleId: string;
  }) {
    const response = await WebHttpClient.client
      .patch(`v3/alerts/${params.alertId}/review`, {
        json: { equipmentId: params.equipmentId, ruleId: params.ruleId },
        timeout: 60000,
      })
      .json<ApiResponse<AlertWithRuleSet>>();

    return response.data;
  }

  static async resolveAlert(params: {
    alertId: string;
    deviceId: string;
    ruleId: string;
    equipmentId: string;
    feedback?: string;
  }): Promise<AlertWithRuleSet> {
    const response = await WebHttpClient.client
      .patch(`v3/alerts/${params.alertId}/resolve`, {
        json: {
          deviceFriendlyId: params.deviceId,
          ruleId: params.ruleId,
          equipmentId: params.equipmentId,
          feedback: params.feedback,
        },
        timeout: 60000,
      })
      .json<ApiResponse<AlertWithRuleSet>>();

    return response.data;
  }
}
