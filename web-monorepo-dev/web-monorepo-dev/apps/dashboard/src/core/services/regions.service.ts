import { Region } from "@nclarityai/contracts";

import { privateAxios } from "../../config/axios";
import { ApiResponse } from "../types";

export type GetRegionsResponseData = Region[];
export type GetRegionsResponse = ApiResponse<GetRegionsResponseData>;

export class RegionsService {
  static async getRegions(): Promise<GetRegionsResponseData> {
    const response = await privateAxios.get<GetRegionsResponse>("/v3/regions");

    return response.data.data;
  }

  static async createRegion(regionName: string): Promise<Region[]> {
    const response = await privateAxios.post<ApiResponse<Region[]>>(
      "/v3/regions",
      {
        regions: regionName,
      },
    );

    return response.data.data;
  }

  static async deleteRegion(regionId: string): Promise<Region> {
    const response = await privateAxios.delete<ApiResponse<Region>>(
      `/v3/regions/${regionId}`,
    );

    return response.data.data;
  }
}
