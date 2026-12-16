import type { ChartMapping } from "@nclarityai/contracts";

import { WebHttpClient } from "@/core/services/service";
import type { ApiResponse } from "@/core/types";
import {
  AI_FAULTS_TIMEOUT_MS,
  AiFaultCategory,
  type ActiveInsightRow,
  type AiFaultNote,
  type AiFaultNoteRecord,
  type AiFaultResolvedPatchBody,
  type AiFaultShareBody,
  type AiFaultsPage,
  type AiFaultsPagination,
  type InsightResolutionFilter,
  type InsightSeverityFilter,
  type InsightType,
} from "./aiFaults.api";

type ChartMeasuresResponse = ChartMapping[keyof ChartMapping][];

export class AiFaultService {
  /** One cursor page of `GET v3/aifaults`. Omit `cursor` for the first page. */
  static async getAiFaultsPage(params: {
    severity?: InsightSeverityFilter;
    resolution?: InsightResolutionFilter;
    insightType?: InsightType;
    cursor?: string;
    signal?: AbortSignal;
  }): Promise<AiFaultsPage> {
    const searchParams = new URLSearchParams();

    if (params.severity) {
      searchParams.set("filters[severity]", params.severity);
    }

    if (params.resolution) {
      searchParams.set("filters[resolution]", params.resolution);
    }

    if (params.insightType) {
      searchParams.set("filters[insightType]", params.insightType);
    }

    if (params.cursor) {
      searchParams.set("cursor", params.cursor);
    }

    const response = await WebHttpClient.client
      .get("v3/aifaults", {
        searchParams,
        timeout: AI_FAULTS_TIMEOUT_MS,
        signal: params.signal,
      })
      .json<{ data: ActiveInsightRow[]; pagination: AiFaultsPagination }>();

    return { data: response.data ?? [], pagination: response.pagination };
  }

  static async getAiFaults(): Promise<ActiveInsightRow[]> {
    const page = await AiFaultService.getAiFaultsPage({});

    return page.data;
  }

  /** `GET v3/aifaults/notes/:faultId` — notes for a single fault. */
  static async getAiFaultNotes(faultId: number): Promise<AiFaultNoteRecord[]> {
    const response = await WebHttpClient.client
      .get(`v3/aifaults/notes/${faultId}`)
      .json<ApiResponse<AiFaultNoteRecord[]>>();

    return response.data ?? [];
  }

  static async markAiFaultReviewed(
    id: number,
    isReviewed: boolean,
  ): Promise<void> {
    await WebHttpClient.client
      .patch("v3/aifaults/reviewed", {
        json: { id, isReviewed },
      })
      .json<ApiResponse<unknown>>();
  }

  static async resolveAiFault({
    id,
    deviceId,
    qualityLabel,
    feedback,
    mlInstruction,
    immediateService,
  }: AiFaultResolvedPatchBody): Promise<void> {
    const isCorrect = qualityLabel === AiFaultCategory.Valid;

    await WebHttpClient.client
      .patch("v3/aifaults/resolved", {
        json: {
          id,
          deviceId,
          isCorrect,
          qualityLabel,
          feedback,
          mlInstruction,
          immediateService,
        },
      })
      .json<ApiResponse<unknown>>();
  }

  static async getChartMeasures(): Promise<ChartMeasuresResponse> {
    const response = await WebHttpClient.client
      .get("v3/charts/measures", {
        searchParams: { sorted: "1" },
      })
      .json<ApiResponse<ChartMeasuresResponse>>();

    return response.data ?? [];
  }

  static async createAiFaultNote({
    faultId,
    note,
    userName,
  }: AiFaultNote): Promise<void> {
    await WebHttpClient.client
      .post("v3/aifaults/notes", {
        json: {
          faultId,
          note,
          userName,
        },
      })
      .json<ApiResponse<unknown>>();
  }

  static async shareAiFault({
    faultId,
    email,
    detectedAt,
  }: AiFaultShareBody): Promise<void> {
    await WebHttpClient.client
      .post("v3/aifaults/share", {
        json: {
          faultId,
          email,
          detectedAt,
        },
      })
      .json<ApiResponse<unknown>>();
  }
}
