import { HttpClient } from "@/core/services/client";
import { ApiResponse } from "@/core/types";
import { aggregateModelAccuracy } from "./aggregate";
import {
  GetModelAccuracyParams,
  ModelAccuracyRecord,
  ModelAccuracyResponse,
} from "./modelAccuracy.api";

export class ModelAccuracyService {
  // Uses the same repeated `buildingId` query params as the other device
  // screens.
  static async getModelAccuracy({
    buildingIds,
    startDate,
    endDate,
  }: GetModelAccuracyParams): Promise<ModelAccuracyRecord[]> {
    if (!buildingIds || buildingIds.length === 0) {
      return [];
    }

    const searchParams = new URLSearchParams();

    buildingIds.forEach((id) => {
      searchParams.append("buildingId", id);
    });

    if (startDate) {
      searchParams.append("startDate", startDate);
    }

    if (endDate) {
      searchParams.append("endDate", endDate);
    }

    const response = await HttpClient.client
      .get("v3/aifaults/fault-for-ops", {
        searchParams,
        timeout: 60000,
      })
      .json<ApiResponse<ModelAccuracyResponse>>();

    return aggregateModelAccuracy(response.data);
  }
}
