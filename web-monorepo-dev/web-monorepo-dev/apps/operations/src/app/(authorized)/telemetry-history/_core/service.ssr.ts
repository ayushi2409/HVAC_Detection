import {
  type Equipment,
  type ExportRequest,
  type ExportRequestEquipmentIds,
} from "@nclarityai/contracts";

import { SsrHttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";

export type TelemetryExportResponseItem = Omit<
  ExportRequest,
  "equipmentIds"
> & {
  equipmentIds: (ExportRequestEquipmentIds & {
    equipment: Equipment;
  })[];
};
export type TelemetryExportResponse = TelemetryExportResponseItem[];

export default class SsrTelemetryHistoryService {
  static async getTelemetryExports(): Promise<TelemetryExportResponse> {
    const response = await SsrHttpClient.client
      .get("v3/telemetry/exports")
      .json<ApiResponse<TelemetryExportResponse>>();

    return response.data;
  }
}
