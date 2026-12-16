import {
  type Equipment,
  type ExportRequest,
  type ExportRequestEquipmentIds,
} from "@nclarityai/contracts";

import { privateAxios } from "../../../config/axios.config";
import { ApiResponse } from "../../../core/types";

export type TelemetryExportResponseItem = Omit<
  ExportRequest,
  "equipmentIds"
> & {
  equipmentIds: (ExportRequestEquipmentIds & {
    equipment: Equipment;
  })[];
};
export type TelemetryExportResponse = TelemetryExportResponseItem[];

export class TelemetryHistoryService {
  static async requestTelemetryHistory(params: {
    equipmentIds: string[];
    startDate: number;
    endDate: number;
    exportType: string;
  }) {
    const response = await privateAxios.post<ApiResponse<ExportRequest>>(
      "/v3/telemetry/exports",
      params,
    );

    return response.data;
  }

  static async getTelemetryExports() {
    const response = await privateAxios.get<
      ApiResponse<TelemetryExportResponse>
    >("/v3/telemetry/exports");

    return response.data.data;
  }
}
