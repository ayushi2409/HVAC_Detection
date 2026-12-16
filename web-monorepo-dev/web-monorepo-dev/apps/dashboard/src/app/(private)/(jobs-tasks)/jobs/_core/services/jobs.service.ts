import {
  downloadBlob,
  extractFilenameFromHeader,
} from "@/core/helpers/downloadBlob";
import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";
import type {
  BuildOpsDepartment,
  BuildOpsJobType,
  BuildOpsServiceAgreement,
  CreateJobPayload,
  CreateJobWithTaskPayload,
  CreatedJob,
  CreatedJobWithTask,
  JobTypeCategory,
} from "../types/create-job";
import type {
  DeleteJobResult,
  JobStatus,
  JobsListResponse,
  PublishJobResponse,
  PublishJobResult,
} from "../types/job-list";

export class JobsService {
  static async getJobs(params?: {
    equipmentId?: string;
    status?: JobStatus | JobStatus[];
    expand?: string;
    shouldPaginate?: boolean;
  }): Promise<JobsListResponse> {
    const searchParams = new URLSearchParams();

    if (params?.equipmentId)
      searchParams.set("equipmentId", params.equipmentId);
    if (params?.status) {
      const status = Array.isArray(params.status)
        ? params.status.join(",")
        : params.status;

      searchParams.set("status", status);
    }
    if (params?.expand) searchParams.set("expand", params.expand);
    if (params?.shouldPaginate !== undefined)
      searchParams.set("page", params.shouldPaginate ? "1" : "0");

    const response = await WebHttpClient.client
      .get("v3/jobs", { searchParams, cache: "no-store" })
      .json<JobsListResponse>();

    return response;
  }

  static async getJobsServerSide(params: {
    limit: number;
    cursor?: string;
    status?: JobStatus[];
    sort?: "createdAt" | "title";
    order?: "asc" | "desc";
    search?: string;
  }): Promise<JobsListResponse> {
    const searchParams = new URLSearchParams();

    searchParams.set("take", params.limit.toString());
    if (params.cursor) searchParams.set("cursor", params.cursor);
    if (params.status?.length)
      searchParams.set("status", params.status.join(","));
    if (params.sort) searchParams.set("sort", params.sort);
    if (params.order) searchParams.set("order", params.order);
    if (params.search) searchParams.set("search", params.search);

    const response = await WebHttpClient.client
      .get("v3/jobs", { searchParams, cache: "no-store" })
      .json<JobsListResponse>();

    return response;
  }

  static async getCatalogJobTypes(category?: JobTypeCategory) {
    const searchParams = new URLSearchParams();

    if (category) searchParams.set("tag_type", category);

    const response = await WebHttpClient.client
      .get("v3/integrations/buildops/catalog/job-types", { searchParams })
      .json<
        ApiResponse<{
          items: BuildOpsJobType[];
          totalCount: number;
        }>
      >();

    return response.data.items;
  }

  /**
   * Service agreements scoped to the customer that owns the given
   * building's mapped BuildOps site. Backend resolves the scoping
   * internally from `buildingId` — tolerant of a not-yet-mapped building
   * or a disconnected integration (returns an empty list rather than an
   * error in those cases).
   */
  static async getBuildingServiceAgreements(buildingId: string) {
    const response = await WebHttpClient.client
      .get(
        `v3/integrations/buildops/buildings/${buildingId}/service-agreements`,
        {
          timeout: 120000,
        },
      )
      .json<
        ApiResponse<{
          items: BuildOpsServiceAgreement[];
          totalCount: number;
        }>
      >();

    return response.data.items;
  }

  static async getCatalogDepartments() {
    const response = await WebHttpClient.client
      .get("v3/integrations/buildops/catalog/departments")
      .json<
        ApiResponse<{
          items: BuildOpsDepartment[];
          totalCount: number;
        }>
      >();

    return response.data.items;
  }

  static async createJob(payload: CreateJobPayload) {
    const response = await WebHttpClient.client
      .post("v3/jobs", { json: payload })
      .json<ApiResponse<CreatedJob>>();

    return response.data;
  }

  static async getJobDetail(jobId: string): Promise<CreatedJob> {
    const response = await WebHttpClient.client
      .get(`v3/jobs/${jobId}`)
      .json<ApiResponse<CreatedJob>>();

    return response.data;
  }

  static async editJob(
    jobId: string,
    payload: CreateJobPayload,
  ): Promise<CreatedJob> {
    const response = await WebHttpClient.client
      .patch(`v3/jobs/${jobId}`, { json: payload })
      .json<ApiResponse<CreatedJob>>();

    return response.data;
  }

  static async publishJob(jobId: string): Promise<PublishJobResult> {
    const response = await WebHttpClient.client
      .post(`v3/jobs/${jobId}/publish`, { timeout: 30000 })
      .json<PublishJobResponse>();

    return response.data;
  }

  static async deleteJob(
    jobId: string,
    deleteAssignedTasks?: boolean,
  ): Promise<DeleteJobResult> {
    const searchParams = new URLSearchParams();

    if (deleteAssignedTasks !== undefined)
      searchParams.set("deleteAssignedTasks", String(deleteAssignedTasks));

    const response = await WebHttpClient.client
      .delete(`v3/jobs/${jobId}`, { searchParams })
      .json<ApiResponse<DeleteJobResult>>();

    return response.data;
  }

  static async downloadJobReport(jobId: string): Promise<void> {
    const response = await WebHttpClient.client.get(`v3/jobs/${jobId}/report`, {
      timeout: 120000,
    });

    const blob = await response.blob();
    const filename = extractFilenameFromHeader(
      response.headers.get("content-disposition"),
      "JobReport.pdf",
    );

    downloadBlob(blob, filename);
  }

  static async getJobReportPdfBlob(jobId: string): Promise<Blob> {
    const response = await WebHttpClient.client.get(`v3/jobs/${jobId}/report`, {
      timeout: 120000,
    });

    return await response.blob();
  }

  static async createJobWithTask(payload: CreateJobWithTaskPayload) {
    const response = await WebHttpClient.client
      .post("v3/jobs/create-job-with-task", {
        json: payload,
        timeout: 120000,
      })
      .json<ApiResponse<CreatedJobWithTask>>();

    return response.data;
  }

  static async createReportEmail(
    jobId: string,
    recipients: string[],
  ): Promise<void> {
    await WebHttpClient.client
      .post(`v3/jobs/${jobId}/report-emails`, {
        json: { recipients },
        timeout: 30000,
      })
      .json<ApiResponse<void>>();
  }
}
