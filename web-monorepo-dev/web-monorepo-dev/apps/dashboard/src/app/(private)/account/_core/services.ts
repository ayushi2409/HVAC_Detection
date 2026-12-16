import { BuildOpsSiteMapping } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/types/types";
import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

export interface LinkPelicanSite {
  buildingId: string;
  pelicanSiteId?: string;
  domain: string;
  name: string;
}

export type PelicanSite = {
  id: string;
  keyVaultReference: string;
  pelicanSiteId: string;
  domain: string;
  name: string;
  buildingId: string;
  createdAt: string;
};

export type PelicanThermostat = {
  name: string;
  serialNo: string;
  temperature: number;
  humidity: number;
  model: string;
  runStatus: string;
  heatSetting: number;
  coolSetting: number;
  system: string;
  fan: string;
  status: string;
};

export type BuildOpsCatalogSite = {
  id: string;
  name: string;
  address: string;
  suggestedBuildingId: string | null;
};

export type BuildOpsCatalogAsset = {
  id: string;
  name: string;
  type: string;
  suggestedEquipmentId: string | null;
};

// Cold-cache response from GET open-jobs-count (contracts/maintenance-jobs.md):
// same jobs cache + warming semantics as GET buildops-jobs, so badge and list
// agree by construction. The client polls until it flips to OK.
export type OpenJobsCountResult =
  | { status: "WARMING" }
  | { status: "OK"; data: { buildingId: string; openJobsCount: number }[] };

export type BuildOpsBuildingItem = {
  building: { id: string; name: string; address: string };
  equipmentStats: { mapped?: number; total: number };
  mapping: {
    id: string;
    buildOpsSiteId: string;
    buildOpsSiteName: string;
  } | null;
  suggestion: {
    id: string;
    companyName: string | null;
    accountNumber: string | null;
  } | null;
};

type AssetMappingItem = {
  equipment: { id: string; name: string; type: string };
  mapping: {
    id: string;
    buildOpsAssetId: string;
    buildOpsAssetName: string;
  } | null;
  suggestedBuildOpsAsset: { id: string; name: string } | null;
};

type SyncMappingsPayload = {
  currentSiteMappingId: string | null;
  isSiteMappingChanged: boolean;
  siteMapping?: {
    buildingId: string;
    buildOpsSiteId: string;
    buildOpsSiteName: string;
  };
  isAssetMappingChanged: boolean;
  assetMappings?: {
    equipmentId: string;
    buildOpsAssetId: string;
    buildOpsAssetName: string;
  }[];
};

type SyncMappingsResult = {
  siteMapping: { id: string }[] | null;
  assetMappings: unknown[] | null;
};
export class IntegrationsService {
  static async getAllPelicanSitesForCurrentCorporate(): Promise<PelicanSite[]> {
    const response = await WebHttpClient.client
      .get("v3/integrations/pelican")
      .json<ApiResponse<PelicanSite[]>>();

    return response.data;
  }

  static async connectPelican(params: { username: string; password: string }) {
    const response = await WebHttpClient.client
      .post("v3/integrations/pelican", {
        json: {
          username: params.username,
          password: params.password,
        },
        timeout: 120000,
      })
      .json<ApiResponse<PelicanSite>>();

    return response.data;
  }

  static async getSitesOfCurrentPelicanIntegration(pelicanSiteId: string) {
    const response = await WebHttpClient.client
      .get(`v3/integrations/pelican/${pelicanSiteId}`)
      .json<ApiResponse<PelicanSite[]>>();

    return response.data;
  }

  static async linkPelicanSites(
    integrationId: string,
    links: LinkPelicanSite[],
  ) {
    const response = await WebHttpClient.client
      .patch(`v3/integrations/pelican/${integrationId}/link`, {
        json: links,
      })
      .json<ApiResponse<PelicanSite[]>>();

    return response.data;
  }

  static async deletePelicanIntegration(pelicanSiteId: string) {
    const response = await WebHttpClient.client
      .delete(`v3/integrations/pelican/${pelicanSiteId}`)
      .json<ApiResponse<void>>();

    return response.data;
  }

  static async getThermostatsBySite(pelicanSiteId: string) {
    const response = await WebHttpClient.client
      .get(`v3/integrations/pelican/${pelicanSiteId}/thermostats`)
      .json<ApiResponse<PelicanThermostat[]>>();

    return response.data;
  }

  static async getBuildOpsConnection() {
    const response = await WebHttpClient.client
      .get("v3/integrations/buildops")
      .json<
        ApiResponse<{
          status: string;
          provider: string;
          metadata: {
            tenantId?: string;
          };
        }>
      >();

    return response.data;
  }

  static async connectBuildOps(params: {
    clientId: string;
    clientSecret: string;
    tenantId: string;
  }) {
    const response = await WebHttpClient.client
      .put("v3/integrations/buildops", {
        json: params,
      })
      .json<ApiResponse<{ status: string; provider: string }>>();

    return response.data;
  }

  static async getBuildOpsSiteMappings(): Promise<BuildOpsBuildingItem[]> {
    const response = await WebHttpClient.client
      .get("v3/integrations/buildops/site-mappings", {
        timeout: 60000,
      })
      .json<ApiResponse<BuildOpsBuildingItem[]>>();

    return response.data;
  }

  static async getBuildOpsOpenJobsCount(): Promise<OpenJobsCountResult> {
    const response = await WebHttpClient.client
      .get("v3/integrations/buildops/open-jobs-count", {
        timeout: 60000,
      })
      .json<
        | { status: "WARMING" }
        | ApiResponse<{ buildingId: string; openJobsCount: number }[]>
      >();

    if (!("data" in response)) {
      return { status: "WARMING" };
    }

    return { status: "OK", data: response.data };
  }

  static async refreshBuildOpsJobs(): Promise<void> {
    await WebHttpClient.client.post("v3/integrations/buildops/jobs/refresh");
  }

  static async refreshBuildOpsCatalog(): Promise<void> {
    await WebHttpClient.client.post("v3/integrations/buildops/catalog/refresh");
  }

  static async syncMappings(
    payload: SyncMappingsPayload,
  ): Promise<SyncMappingsResult> {
    const response = await WebHttpClient.client
      .put("v3/integrations/buildops/sync-mappings", { json: payload })
      .json<ApiResponse<SyncMappingsResult>>();

    return response.data;
  }

  static async getBuildOpsCatalogSites() {
    const response = await WebHttpClient.client
      .get("v3/integrations/buildops/catalog/sites", {
        timeout: 60000,
      })
      .json<ApiResponse<{ items: BuildOpsCatalogSite[] }>>();

    return response.data.items;
  }

  /**
   * Server-side search over the cached property catalog (FR-018) — the
   * picker never downloads the full ~4,000-row catalog itself.
   */
  static async searchBuildOpsCatalogSites(params: {
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    const response = await WebHttpClient.client
      .get("v3/integrations/buildops/catalog/sites", {
        searchParams: {
          ...(params.search ? { search: params.search } : {}),
          limit: params.limit ?? 20,
          offset: params.offset ?? 0,
        },
        timeout: 60000,
      })
      .json<
        ApiResponse<{
          items: BuildOpsCatalogSite[];
          totalCount: number;
          limit: number;
          offset: number;
        }>
      >();

    return response.data;
  }

  static async getBuildOpsCatalogAssets(buildOpsSiteId: string) {
    const response = await WebHttpClient.client
      .get("v3/integrations/buildops/catalog/assets", {
        searchParams: { buildOpsSiteId },
        timeout: 60000,
      })
      .json<ApiResponse<{ items: BuildOpsCatalogAsset[] }>>();

    return response.data.items;
  }

  static async saveBuildOpsSiteMapping(
    mappings: {
      buildingId: string;
      buildOpsSiteId: string;
      buildOpsSiteName: string;
    }[],
  ) {
    const response = await WebHttpClient.client
      .put("v3/integrations/buildops/site-mappings", {
        json: mappings,
      })
      .json<ApiResponse<BuildOpsSiteMapping[]>>();

    return response.data;
  }

  static async getAssetMappings(
    siteMappingId: string,
  ): Promise<AssetMappingItem[]> {
    const response = await WebHttpClient.client
      .get(
        `v3/integrations/buildops/site-mappings/${siteMappingId}/asset-mappings`,
      )
      .json<ApiResponse<{ items: AssetMappingItem[] }>>();

    return response.data.items;
  }

  static async checkEquipmentMapping(equipmentId: string) {
    const response = await WebHttpClient.client
      .get(`v3/integrations/buildops/asset-mappings/${equipmentId}`)
      .json<
        ApiResponse<{
          mapped: boolean;
          mapping: {
            id: string;
            buildOpsAssetId: string;
            buildOpsAssetName: string;
          } | null;
        }>
      >();

    return response.data;
  }

  static async saveAssetMappings(
    siteMappingId: string,
    payload: {
      items: {
        equipmentId: string;
        buildOpsAssetId: string;
        buildOpsAssetName: string;
      }[];
    },
  ) {
    const response = await WebHttpClient.client
      .post(
        `v3/integrations/buildops/site-mappings/${siteMappingId}/asset-mappings`,
        {
          json: payload,
        },
      )
      .json<ApiResponse<unknown>>();

    return response.data;
  }

  static async deleteSiteMapping(siteMappingId: string): Promise<void> {
    await WebHttpClient.client
      .delete(`v3/integrations/buildops/site-mappings/${siteMappingId}`)
      .json<ApiResponse<void>>();
  }

  static async deleteAssetMapping(
    siteMappingId: string,
    assetMappingId: string,
  ): Promise<void> {
    await WebHttpClient.client
      .delete(
        `v3/integrations/buildops/site-mappings/${siteMappingId}/asset-mappings/${assetMappingId}`,
      )
      .json<ApiResponse<void>>();
  }

  static async disconnectBuildOps(): Promise<void> {
    await WebHttpClient.client.delete("v3/integrations/buildops");
  }
}
