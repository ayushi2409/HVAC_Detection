import { HttpClient } from "@/core/services/SsrService";
import type { ApiResponse } from "@/core/types";
import {
  InsightType,
  type ActiveInsightRow,
  type AiFault,
  type AiFaultCategory,
  type InsightSource,
} from "./aiFaults.api";

export type { ActiveInsightRow, AiFault };

/** List row shape after mapping an API fault for the Active Insights UI. */
export type ActiveInsightListItem = {
  id: string | number;
  insightType: InsightType;
  source: InsightSource;
  parentId: number;
  title: string;
  timeAgo: string;
  equipmentLabel: string;
  equipmentId: string;
  equipmentProfileId: string;
  location: string;
  occurredAtMs: number;
  buildingTimezone: string;
  isReviewed: boolean;
  isResolved: boolean;
  /** AI faults only — rule insights have no review/resolve lifecycle. */
  resolutionCategory?: AiFaultCategory;
  severity: string;
  confidence: string;
};

export class SsrAiFaultService {
  static async getAiFaults(): Promise<ActiveInsightRow[]> {
    const response = await HttpClient.client
      .get("v3/aifaults")
      .json<ApiResponse<ActiveInsightRow[]>>();

    return response.data ?? [];
  }
}
