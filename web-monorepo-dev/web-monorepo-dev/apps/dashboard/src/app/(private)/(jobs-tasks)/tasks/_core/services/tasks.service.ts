import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";
import type {
  CreateTaskPayload,
  CreatedTask,
  TaskDescriptionResult,
} from "../types/create-task";
import type { TaskListItem, TasksListResponse } from "../types/task-list";

export type UpdateTaskPayload = {
  title?: string;
  description?: string;
  jobId?: string | null;
};

export class TasksService {
  static async getTasks(params?: {
    jobId?: string;
    equipmentId?: string;
    unassigned?: boolean;
    status?: Array<"IN_DRAFT" | "PUBLISHED" | "FAILED">;
    expand?: string;
  }): Promise<TasksListResponse> {
    const searchParams = new URLSearchParams();

    if (params?.jobId) searchParams.set("jobId", params.jobId);
    if (params?.equipmentId)
      searchParams.set("equipmentId", params.equipmentId);
    if (params?.unassigned) searchParams.set("unassigned", "1");
    if (params?.status?.length)
      searchParams.set("status", params.status.join(","));
    if (params?.expand) searchParams.set("expand", params.expand);

    const response = await WebHttpClient.client
      .get("v3/tasks", { searchParams })
      .json<TasksListResponse>();

    return response;
  }

  static async getTasksServerSide(params: {
    limit: number;
    cursor?: string;
    sort?: "createdAt" | "title";
    order?: "asc" | "desc";
    search?: string;
  }): Promise<TasksListResponse> {
    const searchParams = new URLSearchParams();

    searchParams.set("take", params.limit.toString());
    if (params.cursor) searchParams.set("cursor", params.cursor);
    if (params.sort) searchParams.set("sort", params.sort);
    if (params.order) searchParams.set("order", params.order);
    if (params.search) searchParams.set("search", params.search);

    const response = await WebHttpClient.client
      .get("v3/tasks", { searchParams })
      .json<TasksListResponse>();

    return response;
  }

  static async createTask(payload: CreateTaskPayload) {
    const response = await WebHttpClient.client
      .post("v3/tasks", { json: payload })
      .json<ApiResponse<CreatedTask>>();

    return response.data;
  }

  static async getTaskDescription(payload: {
    telemetryId: string;
    timestamp: string;
  }) {
    const response = await WebHttpClient.client
      .post("v3/tasks/description", { json: payload })
      .json<ApiResponse<TaskDescriptionResult>>();

    return response.data;
  }

  static async enhanceTaskDescription(payload: { description: string }) {
    const response = await WebHttpClient.client
      .post("v3/tasks/description/enhance", { json: payload })
      .json<ApiResponse<{ description: string }>>();

    return response.data;
  }

  static async importTasks(payload: { jobId: string; taskIds: string[] }) {
    const response = await WebHttpClient.client
      .post("v3/tasks/import", { json: payload })
      .json<ApiResponse<{ importedTasks: string[] }>>();

    return response.data;
  }

  static async updateTask(taskId: string, payload: UpdateTaskPayload) {
    const response = await WebHttpClient.client
      .patch(`v3/tasks/${taskId}`, { json: payload })
      .json<ApiResponse<TaskListItem>>();

    return response.data;
  }

  static async deleteTasks(payload: { taskIds: string[] }) {
    const response = await WebHttpClient.client
      .delete("v3/tasks", { json: payload })
      .json<
        ApiResponse<{ deletedTaskIds: string[]; skippedTaskIds: string[] }>
      >();

    return response.data;
  }

  static async removeTasksFromJob(payload: { taskIds: string[] }) {
    const response = await WebHttpClient.client
      .patch("v3/tasks/job", { json: payload })
      .json<
        ApiResponse<{ removedTaskIds: string[]; skippedTaskIds: string[] }>
      >();

    return response.data;
  }
}
