import { HttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";
import { BuildOpsBuildingItem, PelicanSite } from "./services";

export class SsrIntegrationsService {
  static async getAllPelicanSitesForCurrentCorporate(): Promise<PelicanSite[]> {
    const response = await HttpClient.client
      .get("v3/integrations/pelican")
      .json<ApiResponse<PelicanSite[]>>();

    return response.data;
  }

  static async getBuildOpsSiteMappings(): Promise<BuildOpsBuildingItem[]> {
    const response = await HttpClient.client
      .get("v3/integrations/buildops/site-mappings")
      .json<ApiResponse<BuildOpsBuildingItem[]>>();

    return response.data;
  }
}
