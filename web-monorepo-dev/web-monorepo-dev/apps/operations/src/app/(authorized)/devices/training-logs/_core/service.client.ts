import { HttpClient } from "@/core/services/client";
import { ApiResponse } from "@/core/types";
import { aggregateTrainingLogs } from "./aggregate";
import {
  GetTrainingLogsParams,
  TrainingDataCountResponse,
  TrainingLogsResponse,
  TrainingLogsSummary,
} from "./trainingLogs.api";

export class TrainingLogsService {
  static async getTrainingLogs({
    buildingIds,
  }: GetTrainingLogsParams): Promise<TrainingLogsSummary | undefined> {
    if (!buildingIds || buildingIds.length === 0) {
      return undefined;
    }

    const searchParams = new URLSearchParams();

    buildingIds.forEach((id) => {
      searchParams.append("buildingId", id);
    });

    const response = await HttpClient.client
      .get("v3/aifaults/training-logs", {
        searchParams,
        timeout: 60000,
      })
      .json<ApiResponse<TrainingLogsResponse>>();

    return aggregateTrainingLogs(
      response.data ?? { logs: [], pulseIds: [], equipment: [] },
    );
  }

  static async getTrainingDataCount(): Promise<TrainingDataCountResponse> {
    const response = await HttpClient.client
      .get("v3/aifaults/training-data-count", {
        timeout: 60000,
      })
      .json<ApiResponse<TrainingDataCountResponse>>();

    return response.data;
  }
}
