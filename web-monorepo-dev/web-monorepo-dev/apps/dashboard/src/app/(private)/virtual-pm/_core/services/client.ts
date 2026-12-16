import { TSDB } from "@nclarityai/contracts";
import { HTTPError } from "ky";

import {
  downloadBlob,
  extractFilenameFromHeader,
} from "@/core/helpers/downloadBlob";
import { WebHttpClient } from "@/core/services/service";
import { ApiErrorResponse, ApiResponse } from "@/core/types";
import { Measures } from "../types";
import type {
  BuildOpsDepartment,
  BuildOpsJob,
  BuildOpsJobType,
  BuildOpsJobsResult,
  BuildOpsServiceAgreement,
  CreateRepairPayload,
  CreateRepairTaskPayload,
  CreateVpmSessionPayload,
  EnrichedBuildOpsTask,
  GenerateDescriptionPayload,
  GenerateDescriptionResponse,
  JobTypeCategory,
  PublishSessionResult,
  SelectSnapshotPayload,
  UpdateRepairPayload,
  UpdateRepairTaskPayload,
  UpdateVpmSessionPayload,
  VpmRepair,
  VpmRepairTask,
  VpmSession,
  VpmSessionDetail,
  VpmSessionSnapshot,
  VpmTaskCompletion,
} from "../types/vpm-session";
import { processPdfResponse } from "../utils/helpers";

export type GetEquipmentSnapshot = {
  id: string;
  equipmentId: string;
  snapshotDate: string;
  telemetryTs: string;
  outdoorAirTemp: string;
  timeInCooling: string;
  totalAmps: string;
  telemetryId: string;
  telemetryData: TSDB.TelemetryRecord;
  timestamp: string;
  intervalType: string;
};

export type GetFlagsResponse = {
  flaggedAt: string;
  variableName: string;
  vpmSnapshotId: string;
  id: string;
  userId: number;
  reason?: string;
}[];

export type SnapshotExportListResponse = {
  snapshotIds: string[];
};

// Thrown when a mapped building's BuildOps property no longer exists
// upstream (backend code BUILDOPS_SITE_NOT_FOUND) — distinct from a
// generic fetch failure so the UI can render an explicit broken-link
// state instead of "no open maintenance jobs".
export class BuildOpsSiteNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BuildOpsSiteNotFoundError";
  }
}

export class VirtualPMService {
  static async getSnapshotByEquipmentId(params: {
    equipmentId: string;
    vpmType: string;
    startDate: string;
    endDate: string;
  }) {
    const { startDate, endDate, vpmType, equipmentId } = params;
    const response = await WebHttpClient.client
      .get(
        `v3/equipment/${equipmentId}/vpm-snapshots?&vpmType=${vpmType}&vpmIntervalType=DAILY&startDate=${startDate}&endDate=${endDate}`,
      )
      .json<ApiResponse<GetEquipmentSnapshot[]>>();

    return response.data;
  }

  static async getMeasures() {
    const response = await WebHttpClient.client
      .get("v3/charts/measures")
      .json<ApiResponse<Measures[]>>();

    return response.data;
  }

  static async getVpmPdfReportV2(params: {
    buildingId: string;
    exportRequestId: string;
  }) {
    const response = await WebHttpClient.client.post(
      `v3/buildings/${params.buildingId}/vpm-export-request/${params.exportRequestId}`,
      {
        timeout: 120000,
      },
    );

    const blob = await processPdfResponse(response);
    const contentDisposition = response.headers.get("content-disposition");
    const filename = extractFilenameFromHeader(
      contentDisposition,
      "VPMReport.pdf",
    );

    downloadBlob(blob, filename);
  }

  static async getVpmPdfBlob(params: {
    buildingId: string;
    exportRequestId: string;
  }) {
    const response = await WebHttpClient.client.post(
      `v3/buildings/${params.buildingId}/vpm-export-request/${params.exportRequestId}`,
      {
        timeout: 120000,
      },
    );

    return await processPdfResponse(response);
  }

  static async downloadReport(sessionId: string) {
    if (!sessionId) return;

    const response = await WebHttpClient.client.get(
      `v3/vpm-sessions/${sessionId}/report`,
      {
        searchParams: { format: "zip" },
        timeout: 120000,
      },
    );

    const blob = await response.blob();
    const contentDisposition = response.headers.get("content-disposition");
    const filename = extractFilenameFromHeader(
      contentDisposition,
      "VPMReport.zip",
    );

    downloadBlob(blob, filename);
  }

  static async getSessionVpmPdfBlob(params: { sessionId: string }) {
    const { sessionId } = params;
    const url = `v3/vpm-sessions/${sessionId}/report?format=pdf`;

    const response = await WebHttpClient.client.get(url, {
      timeout: 120000,
    });

    return await processPdfResponse(response);
  }

  static async flagValue(params: {
    vpmSnapshotId: string;
    variableName: string;
    reason?: string;
  }) {
    const response = await WebHttpClient.client
      .post(`v3/vpm-flags`, {
        json: params,
      })
      .json<ApiResponse<void>>();

    return response;
  }

  static async updateFlag(params: { flagId: string; reason?: string }) {
    const response = await WebHttpClient.client
      .patch(`v3/vpm-flags/${params.flagId}`, {
        json: { reason: params.reason },
      })
      .json<ApiResponse<void>>();

    return response;
  }

  static async unflagValue(params: { flagId: string }) {
    const response = await WebHttpClient.client
      .delete(`v3/vpm-flags/${params.flagId}`)
      .json<ApiResponse<void>>();

    return response;
  }

  static async getFlags(vpmSnapshotId: string) {
    const searchParams = new URLSearchParams();

    searchParams.append("vpmSnapshotId", vpmSnapshotId);

    const response = await WebHttpClient.client
      .get(`v3/vpm-flags`, {
        searchParams,
      })
      .json<ApiResponse<GetFlagsResponse>>();

    return response.data;
  }

  static async upsertExportRequest(params: {
    buildingId: string;
    exportRequestId: string;
    snapshotIds: string[];
  }) {
    const { buildingId, snapshotIds, exportRequestId } = params;
    const response = await WebHttpClient.client
      .put(`v3/buildings/${buildingId}/vpm-export-request/${exportRequestId}`, {
        json: { snapshotIds },
      })
      .json<ApiResponse<void>>();

    return response;
  }

  static async getSnapshotExportList(params: {
    buildingId: string;
    exportId: string;
  }) {
    const { buildingId, exportId } = params;

    const response = await WebHttpClient.client
      .get(`v3/buildings/${buildingId}/vpm-export-request/${exportId}`)
      .json<ApiResponse<SnapshotExportListResponse>>();

    return response;
  }

  static async removeAllSnapshots(params: {
    buildingId: string;
    exportRequestId: string;
  }) {
    const { buildingId, exportRequestId } = params;

    const response = await WebHttpClient.client.delete(
      `v3/buildings/${buildingId}/vpm-export-request/${exportRequestId}`,
    );

    return response;
  }

  // --- vPM Sessions ---

  static async createSession(payload: CreateVpmSessionPayload) {
    const response = await WebHttpClient.client
      .post("v3/vpm-sessions", { json: payload })
      .json<ApiResponse<VpmSession>>();

    return response.data;
  }

  static async getSession(sessionId: string) {
    const response = await WebHttpClient.client
      .get(`v3/vpm-sessions/${sessionId}`)
      .json<ApiResponse<VpmSessionDetail>>();

    return response.data;
  }

  static async getActiveSession(buildingId: string) {
    const response = await WebHttpClient.client
      .get("v3/vpm-sessions/active", {
        searchParams: { buildingId },
      })
      .json<ApiResponse<VpmSession | null>>();

    return response.data;
  }

  static async updateSession(
    sessionId: string,
    payload: UpdateVpmSessionPayload,
  ) {
    const response = await WebHttpClient.client
      .patch(`v3/vpm-sessions/${sessionId}`, { json: payload })
      .json<ApiResponse<VpmSession>>();

    return response.data;
  }

  static async discardSession(sessionId: string) {
    await WebHttpClient.client.delete(`v3/vpm-sessions/${sessionId}`);
  }

  static async publishSession(sessionId: string) {
    const response = await WebHttpClient.client
      .post(`v3/vpm-sessions/${sessionId}/publish`)
      .json<ApiResponse<PublishSessionResult>>();

    return response.data;
  }

  // --- BuildOps ---

  static async getBuildOpsJobs(
    buildingId: string,
  ): Promise<BuildOpsJobsResult> {
    try {
      const response = await WebHttpClient.client
        .get(`v3/buildings/${buildingId}/buildops-jobs`, {
          timeout: 180000,
        })
        .json<{ status: "WARMING" } | ApiResponse<BuildOpsJob[]>>();

      if (!("data" in response)) {
        return { status: "WARMING" };
      }

      return { status: "OK", data: response.data };
    } catch (error) {
      if (error instanceof HTTPError) {
        const body = (await error.response
          .json()
          .catch(() => null)) as ApiErrorResponse | null;

        if (body?.code === "BUILDOPS_SITE_NOT_FOUND") {
          throw new BuildOpsSiteNotFoundError(
            typeof body.message === "string"
              ? body.message
              : "The BuildOps property linked to this building no longer exists",
          );
        }
      }

      throw error;
    }
  }

  static async getBuildOpsDepartments(sessionId: string) {
    const response = await WebHttpClient.client
      .get(`v3/vpm-sessions/${sessionId}/buildops-departments`)
      .json<ApiResponse<BuildOpsDepartment[]>>();

    return response.data;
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

  static async getServiceAgreements(customerId?: string) {
    const searchParams = new URLSearchParams();

    if (customerId) searchParams.set("customer_id", customerId);

    const response = await WebHttpClient.client
      .get("v3/integrations/buildops/catalog/service-agreements", {
        searchParams,
        timeout: 180000,
      })
      .json<
        ApiResponse<{
          items: BuildOpsServiceAgreement[];
          totalCount: number;
        }>
      >();

    return response.data.items;
  }

  // --- Snapshots ---

  static async selectSnapshot(
    sessionId: string,
    payload: SelectSnapshotPayload,
  ) {
    const response = await WebHttpClient.client
      .post(`v3/vpm-sessions/${sessionId}/snapshots`, { json: payload })
      .json<ApiResponse<VpmSessionSnapshot>>();

    return response.data;
  }

  static async getSessionSnapshots(sessionId: string) {
    const response = await WebHttpClient.client
      .get(`v3/vpm-sessions/${sessionId}/snapshots`)
      .json<ApiResponse<VpmSessionSnapshot[]>>();

    return response.data;
  }

  static async removeSnapshot(sessionId: string, snapshotId: string) {
    await WebHttpClient.client.delete(
      `v3/vpm-sessions/${sessionId}/snapshots/${snapshotId}`,
    );
  }

  // --- Tasks ---

  static async getTasks(sessionId: string, equipmentId?: string) {
    const searchParams = new URLSearchParams();

    if (equipmentId) searchParams.set("equipmentId", equipmentId);

    const response = await WebHttpClient.client
      .get(`v3/vpm-sessions/${sessionId}/tasks`, { searchParams })
      .json<ApiResponse<EnrichedBuildOpsTask[]>>();

    return response.data;
  }

  static async createTaskCompletion(sessionId: string, buildOpsTaskId: string) {
    const response = await WebHttpClient.client
      .post(`v3/vpm-sessions/${sessionId}/task-completions`, {
        json: { buildOpsTaskId },
      })
      .json<ApiResponse<VpmTaskCompletion>>();

    return response.data;
  }

  static async deleteTaskCompletion(sessionId: string, completionId: string) {
    await WebHttpClient.client.delete(
      `v3/vpm-sessions/${sessionId}/task-completions/${completionId}`,
    );
  }

  static async reopenTask(sessionId: string, buildOpsTaskId: string) {
    const response = await WebHttpClient.client
      .post(`v3/vpm-sessions/${sessionId}/tasks/${buildOpsTaskId}/reopen`)
      .json<
        ApiResponse<{ buildOpsTaskId: string; hadLocalCompletion: boolean }>
      >();

    return response.data;
  }

  // --- Repairs ---

  static async createRepair(sessionId: string, payload: CreateRepairPayload) {
    const response = await WebHttpClient.client
      .post(`v3/vpm-sessions/${sessionId}/repairs`, { json: payload })
      .json<ApiResponse<VpmRepair>>();

    return response.data;
  }

  static async getRepairs(sessionId: string, equipmentId?: string) {
    const searchParams = new URLSearchParams();

    if (equipmentId) searchParams.set("equipmentId", equipmentId);

    const response = await WebHttpClient.client
      .get(`v3/vpm-sessions/${sessionId}/repairs`, { searchParams })
      .json<ApiResponse<VpmRepair[]>>();

    return response.data;
  }

  static async getRepair(sessionId: string, repairId: string) {
    const response = await WebHttpClient.client
      .get(`v3/vpm-sessions/${sessionId}/repairs/${repairId}`)
      .json<ApiResponse<VpmRepair>>();

    return response.data;
  }

  static async updateRepair(
    sessionId: string,
    repairId: string,
    payload: UpdateRepairPayload,
  ) {
    const response = await WebHttpClient.client
      .put(`v3/vpm-sessions/${sessionId}/repairs/${repairId}`, {
        json: payload,
      })
      .json<ApiResponse<VpmRepair>>();

    return response.data;
  }

  static async deleteRepair(sessionId: string, equipmentId: string) {
    await WebHttpClient.client.delete(`v3/vpm-sessions/${sessionId}/repairs`, {
      searchParams: { equipmentId },
    });
  }

  // --- Repair Tasks ---

  static async createRepairTask(
    sessionId: string,
    repairId: string,
    payload: CreateRepairTaskPayload,
  ) {
    const response = await WebHttpClient.client
      .post(`v3/vpm-sessions/${sessionId}/repairs/${repairId}/tasks`, {
        json: payload,
      })
      .json<ApiResponse<VpmRepairTask>>();

    return response.data;
  }

  static async updateRepairTask(
    sessionId: string,
    repairId: string,
    taskId: string,
    payload: UpdateRepairTaskPayload,
  ) {
    const response = await WebHttpClient.client
      .put(`v3/vpm-sessions/${sessionId}/repairs/${repairId}/tasks/${taskId}`, {
        json: payload,
      })
      .json<ApiResponse<VpmRepairTask>>();

    return response.data;
  }

  static async deleteRepairTask(
    sessionId: string,
    repairId: string,
    taskId: string,
  ) {
    await WebHttpClient.client.delete(
      `v3/vpm-sessions/${sessionId}/repairs/${repairId}/tasks/${taskId}`,
    );
  }

  // --- Report Emails ---

  static async createReportEmail(
    sessionId: string,
    recipients: string[],
  ): Promise<void> {
    await WebHttpClient.client
      .post(`v3/vpm-sessions/${sessionId}/report-emails`, {
        json: { recipients },
        timeout: 30000,
      })
      .json<ApiResponse<void>>();
  }

  // --- Descriptions ---

  static async createDescription(
    sessionId: string,
    payload: GenerateDescriptionPayload,
  ) {
    const response = await WebHttpClient.client
      .post(`v3/vpm-sessions/${sessionId}/descriptions`, { json: payload })
      .json<ApiResponse<GenerateDescriptionResponse>>();

    return response.data;
  }
}
