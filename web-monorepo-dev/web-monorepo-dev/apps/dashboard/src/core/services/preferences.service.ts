import {
  InsightMappingIds,
  SchedulePreference,
  UserPreferences,
} from "@nclarityai/contracts";

import {
  NotificationSeverity,
  UserPreferencesCreationPayloadSchema,
} from "../../features/notifications/validations/userPreferenceValidationsForm";
import { WebHttpClient } from "../services/service";
import { ApiResponse } from "../types";

export type CreateUserPreferencesResponseData = UserPreferences & {
  schedules: SchedulePreference[];
};
export type CreateUserPreferencesResponse =
  ApiResponse<CreateUserPreferencesResponseData>;

export type AiInsightSeverity = {
  id: string;
  userPreferenceId: string;
  severity: NotificationSeverity;
  createdAt: string;
  updatedAt: string;
};

export type UserPreferencesResponseData = UserPreferences & {
  schedules: SchedulePreference[];
  insights: InsightMappingIds[];
  selectedEquipment: string[];
  offlineAlertsEquipmentIds: string[];
  aiInsightSeverities: AiInsightSeverity[];
};
export type UserPreferencesResponse = ApiResponse<UserPreferencesResponseData>;

export default class PreferencesUsersService {
  static async getUserPreferences(
    userId: number,
  ): Promise<UserPreferencesResponse> {
    const response = await WebHttpClient.client
      .get(`v3/users/${userId}/preferences`)
      .json<UserPreferencesResponse>();

    return response;
  }

  static async upsertUserPreferences(
    userId: number,
    values: Partial<UserPreferencesCreationPayloadSchema>,
  ) {
    const response = await WebHttpClient.client
      .put(`v3/users/${userId}/preferences`, {
        json: values,
      })
      .json<CreateUserPreferencesResponse>();

    return response.data;
  }

  static async deleteUserSchedulePreference(
    userId: number,
    scheduleId: string,
  ): Promise<void> {
    const result = await WebHttpClient.client
      .delete(`v3/users/${userId}/preferences/schedule/${scheduleId}`)
      .json<void>();

    return result;
  }

  static async deleteUserInsightPreference(
    userId: number,
    insightId: string,
  ): Promise<SchedulePreference> {
    const response = await WebHttpClient.client
      .delete(`v3/users/${userId}/preferences/insights/${insightId}`)
      .json<SchedulePreference>();

    return response;
  }
}
