import { ApiResponse } from "@nclarity/shared";
import {
  xEquipmentProfiles,
  type Building,
  type Customer,
  type Equipment,
  type EquipmentStatusRecord,
  type Kpis,
  type Region,
  type RuleAlertSeverity,
} from "@nclarityai/contracts";

import { WebHttpClient } from "@/core/services/service";
import { BuildingFormSchema } from "@/features/buildings/validations/buildingFormSchema";
import { PelicanSite } from "../../account/_core/services";

export type BuildingsWithCustomers = Building & {
  customer: Customer;
  // this can be removed when the mongo migration is done, the we can use the relational type for the profile

  equipment: (Equipment & {
    equipmentProfile: xEquipmentProfiles.EquipmentProfile;
    condition: RuleAlertSeverity;
    statusRecord: EquipmentStatusRecord;
  })[];
  region?: Region;
};

export type BuildingWithCustomerAndContact = Omit<Building, "contactInfo"> & {
  image: string;
  customer: Customer;
  region: Region;
  contactInfo: {
    name: string;
    email: string;
    phone: string;
  };
  pelicanSites: PelicanSite[];
};

export type GetAllBuildingsResponseData = BuildingsWithCustomers[];
export type GetAllBuildingsResponse = ApiResponse<GetAllBuildingsResponseData>;

export type CreateBuildingResponse =
  ApiResponse<BuildingWithCustomerAndContact>;

export type GetBuildingResponse = ApiResponse<BuildingWithCustomerAndContact>;

export type UpdateBuildingResponse =
  ApiResponse<BuildingWithCustomerAndContact>;

export type BuildingsCondition = {
  id: string;
  name: string;
  condition: RuleAlertSeverity;
};

export default class BuildingsService {
  static async getAllBuildings(): Promise<GetAllBuildingsResponseData> {
    const response = await WebHttpClient.client
      .get("v3/buildings")
      .json<GetAllBuildingsResponse>();

    return response.data;
  }

  static async getAllBuildingsPaginated(
    take: number,
    cursor?: string,
  ): Promise<GetAllBuildingsResponse> {
    const searchParams = new URLSearchParams();

    if (take) {
      searchParams.append("take", take.toString());
    }

    if (cursor) {
      searchParams.append("cursor", cursor);
    }

    const response = await WebHttpClient.client
      .get("v3/buildings", {
        searchParams,
      })
      .json<GetAllBuildingsResponse>();

    return response;
  }

  static async createBuilding(
    buildingData: BuildingFormSchema,
  ): Promise<BuildingWithCustomerAndContact> {
    const response = await WebHttpClient.client
      .post("v3/buildings", {
        json: buildingData,
      })
      .json<CreateBuildingResponse>();

    return response.data;
  }

  static async createBuildingPicture(params: {
    buildingId: string;
    buildingPicture: File;
  }): Promise<BuildingWithCustomerAndContact> {
    const response = await WebHttpClient.client
      .post(`v3/buildings/${params.buildingId}/picture`, {
        headers: {
          "Content-Type": params.buildingPicture.type,
        },
        body: params.buildingPicture,
      })
      .json<CreateBuildingResponse>();

    return response.data;
  }

  static async deleteBuilding(
    id: string,
  ): Promise<BuildingWithCustomerAndContact> {
    const response = await WebHttpClient.client
      .delete(`v3/buildings/${id}`)
      .json<ApiResponse<BuildingWithCustomerAndContact>>();

    return response.data;
  }

  static async getBuilding(
    id: string,
  ): Promise<BuildingWithCustomerAndContact> {
    const response = await WebHttpClient.client
      .get(`v3/buildings/${id}`)
      .json<GetBuildingResponse>();

    return response.data;
  }

  static async updateBuilding(
    buildingId: string,
    buildingData: BuildingFormSchema,
  ): Promise<BuildingWithCustomerAndContact> {
    const response = await WebHttpClient.client
      .put(`v3/buildings/${buildingId}`, {
        json: buildingData,
      })
      .json<UpdateBuildingResponse>();

    return response.data;
  }

  /**
   * This will get the equipment condition for the buildings with online and
   * offline equipment assigned to the logged in user's corporate
   * This is based on the severity scale where general is 0 and critical is 3
   */
  static async getBuildingsCondition(): Promise<BuildingsCondition[]> {
    const response = await WebHttpClient.client
      .get("v3/buildings/condition")
      .json<ApiResponse<BuildingsCondition[]>>();

    return response.data;
  }

  static async getEquipmentForBuilding(
    buildingId: string,
  ): Promise<Equipment[]> {
    const response = await WebHttpClient.client
      .get(`v3/buildings/${buildingId}/equipment`)
      .json<ApiResponse<Equipment[]>>();

    return response.data;
  }
}

export type EquipmentPerformanceResponse = ApiResponse<Kpis>;
export enum EquipmentPerformanceAggregationType {
  Daily = "Daily",
  Weekly = "Weekly",
}

export type EquipmentPerformanceByBuildingResponseData = Kpis[];

export class EquipmentPerformanceService {
  static async getEquipmentPerformanceByEquipmentId(
    equipmentId: string,
    aggregationType: EquipmentPerformanceAggregationType = EquipmentPerformanceAggregationType.Daily,
  ) {
    const searchParams = new URLSearchParams();

    if (aggregationType) {
      searchParams.append("aggregationType", aggregationType);
    }

    const response = await WebHttpClient.client
      .get(`v3/equipment-performance/${equipmentId}`, {
        searchParams,
      })
      .json<EquipmentPerformanceResponse>();

    return response.data;
  }

  static async getEquipmentPerformanceByBuildingId(
    buildingId: string,
    aggregationType: EquipmentPerformanceAggregationType = EquipmentPerformanceAggregationType.Daily,
  ) {
    const searchParams = new URLSearchParams();

    if (aggregationType) {
      searchParams.append("aggregationType", aggregationType);
    }

    const response = await WebHttpClient.client
      .get(`v3/equipment-performance/building/${buildingId}`, {
        searchParams,
      })
      .json<ApiResponse<Kpis[]>>();

    return response.data;
  }
}
