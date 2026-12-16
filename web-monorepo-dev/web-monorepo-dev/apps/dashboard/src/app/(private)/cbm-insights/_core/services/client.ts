import {
  Building,
  CBMHistory,
  CBMHistoryRelapse,
  CompositeRule,
  Equipment,
  EquipmentStatusRecord,
  InsightFrequency,
  Region,
  RuleAlert,
  RuleBasedCondition,
  xEquipmentProfiles,
  type InsightRule,
} from "@nclarityai/contracts";

import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

export type GetCBMInsightPayload = {
  equipmentId: string;
  buildingId: string;
};

export type GetCBMHistoryPayload = GetCBMInsightPayload & {
  insightId: string;
};

export type Relapse = CBMHistoryRelapse & {
  meta: {
    occurrences: number;
  };
};

export type CBMBuildings = Building & {
  equipment: Equipment & {
    equipmentProfile: xEquipmentProfiles.EquipmentProfile;
    statusRecord: EquipmentStatusRecord;
  };
  region?: Region;
  lastTrip: string;
  activeInsights: string;
};

export type GetCBMInsightsResponseData = CBMHistory & {
  insightRule: CompositeRule;
  lastTrip: Relapse;
  relapses: Relapse[];
  count: {
    insightRuleId: string;
    count: number;
  };
};

export type reviewAllCbmInsights = ApiResponse<{
  count: number;
}>;

export type getCbmConditionStatusResponseData = {
  cbmStatus: {
    [key in RuleBasedCondition]?: {
      cbmAlerts: string[];
      amount: number;
    };
  };
  lastTrip: Relapse;
  activeInsightsCount: number;
};

export type GetCBMHistoryResponseData = CBMHistory & {
  insightRule: InsightRule & {
    frequency: InsightFrequency;
    alert: RuleAlert;
  };
  lastTrip: Relapse;
  relapses: Relapse[];
  relapsesCount: number;
};

export type GetCBMHistoryRelapsesResponse = ApiResponse<Relapse[]>;

export class CBMService {
  static async getAllCBMBuildings() {
    const response = await WebHttpClient.client
      .get("v3/buildings?filter=1")
      .json<ApiResponse<Building[]>>();

    return response.data;
  }

  static async enrollBuilding(params: { buildingId: string }): Promise<
    Building & {
      insightsRules: InsightRule[];
    }
  > {
    const response = await WebHttpClient.client
      .post(`v3/buildings/${params.buildingId}/enroll`)
      .json<
        ApiResponse<
          Building & {
            insightsRules: InsightRule[];
          }
        >
      >();

    return response.data;
  }

  static async unenrollBuilding(params: {
    buildingId: string;
  }): Promise<Building> {
    const response = await WebHttpClient.client
      .delete(`v3/buildings/${params.buildingId}/unroll`)
      .json<ApiResponse<Building>>();

    return response.data;
  }

  static async getCBMInsights(payload: GetCBMInsightPayload) {
    const response = await WebHttpClient.client
      .get("v3/cbm-alerts", { searchParams: payload })
      .json<ApiResponse<GetCBMInsightsResponseData[]>>();

    return response.data;
  }

  static async getCBMHistory(payload: GetCBMHistoryPayload) {
    const response = await WebHttpClient.client
      .get("v3/cbm-alerts", {
        searchParams: payload,
      })
      .json<ApiResponse<GetCBMHistoryResponseData[]>>();

    return response.data;
  }

  static async getCbmConditionStatus(params: {
    equipmentId?: string;
    buildingId?: string;
  }) {
    const searchParams = new URLSearchParams();

    if (params.equipmentId) {
      searchParams.set("equipmentId", params.equipmentId);
    }

    if (params.buildingId) {
      searchParams.set("buildingId", params.buildingId);
    }

    const response = await WebHttpClient.client
      .get(`v3/cbm-alerts/status`, {
        searchParams,
      })
      .json<ApiResponse<getCbmConditionStatusResponseData>>();

    return response.data;
  }

  static async reviewAllCbmInsights(params: {
    equipmentId?: string;
    buildingId?: string;
  }) {
    const searchParams = new URLSearchParams();

    if (params.equipmentId) {
      searchParams.set("equipmentId", params.equipmentId);
    }

    if (params.buildingId) {
      searchParams.set("buildingId", params.buildingId);
    }

    const response = await WebHttpClient.client
      .patch(`v3/cbm-alerts/review`, {
        searchParams,
      })
      .json<ApiResponse<reviewAllCbmInsights>>();

    return response.data;
  }

  static async resolveAllCbmInsights(params: {
    equipmentId?: string;
    buildingId?: string;
  }) {
    const searchParams = new URLSearchParams();

    if (params.equipmentId) {
      searchParams.set("equipmentId", params.equipmentId);
    }

    if (params.buildingId) {
      searchParams.set("buildingId", params.buildingId);
    }

    const response = await WebHttpClient.client
      .patch(`v3/cbm-alerts/resolve`, {
        searchParams,
      })
      .json<ApiResponse<reviewAllCbmInsights>>();

    return response.data;
  }

  static async deleteSingleCbmHistoryItem(cbmHistoryId: string) {
    const response = await WebHttpClient.client
      .delete(`v3/cbm-alerts/${cbmHistoryId}`)
      .json<ApiResponse<CBMHistory>>();

    return response.data;
  }

  static async deleteMultiplesCbmHistoryItems(cbmHistoryIds: string[]) {
    const response = await WebHttpClient.client
      .delete("v3/cbm-alerts", {
        json: { cbmHistoryIds },
      })
      .json<ApiResponse<string[]>>();

    return response.data;
  }

  static async reviewCbmHistoryItem(cbmHistoryId: string) {
    const response = await WebHttpClient.client
      .patch(`v3/cbm-alerts/${cbmHistoryId}/review`)
      .json<ApiResponse<CBMHistory>>();

    return response.data;
  }
  static async resolveCbmHistoryItem(cbmHistoryId: string) {
    const response = await WebHttpClient.client
      .patch(`v3/cbm-alerts/${cbmHistoryId}/resolve`)
      .json<ApiResponse<CBMHistory>>();

    return response.data;
  }

  static async getCbmHistoryCount(params: {
    buildingId: string;
    equipmentId: string;
    insightRuleId: string;
  }) {
    const response = await WebHttpClient.client
      .get("v3/cbm-alerts/count", {
        searchParams: params,
      })
      .json<ApiResponse<number>>();

    return response.data;
  }

  static async getCbmHistoryRelapses(params: {
    cbmHistoryId: string;
    take?: number;
    cursor?: number;
  }) {
    const response = await WebHttpClient.client
      .get(`v3/cbm-alerts/${params.cbmHistoryId}/relapses`, {
        searchParams: params,
      })
      .json<GetCBMHistoryRelapsesResponse>();

    return response;
  }
}
