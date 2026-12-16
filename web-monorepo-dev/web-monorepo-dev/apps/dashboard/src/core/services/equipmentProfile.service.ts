import { ApiResponse } from "@nclarity/shared";
import { xEquipmentProfiles } from "@nclarityai/contracts";

import { CTRange } from "@/app/(private)/equipment/_core/service.client";
import { WebHttpClient } from "@/core/services/service";

export type UpdateEquipmentProfilePayload = {
  equipmentProfileId: string;
  equipmentId: string;
  // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
  equipmentProfile: xEquipmentProfiles.EquipmentProfile & {
    ctRange: keyof typeof CTRange;
    serialNumber: string;
  };
  systemProfile?: xEquipmentProfiles.SystemProfile;
};
export type UpdateEquipmentProfileResponse = ApiResponse<
  xEquipmentProfiles.EquipmentProfile & {
    ctRange: keyof typeof CTRange;
    serialNumber: string;
  }
>;

export default class EquipmentProfileService {
  static async getEquipmentProfile(equipmentProfileId: string): Promise<
    xEquipmentProfiles.EquipmentProfile & {
      ctRange: keyof typeof CTRange;
      serialNumber: string;
    }
  > {
    const searchParams = new URLSearchParams();

    const result = await WebHttpClient.client
      .get(`v3/equipment-profile/${equipmentProfileId}`, {
        searchParams,
      })
      .json<
        ApiResponse<
          xEquipmentProfiles.EquipmentProfile & {
            ctRange: keyof typeof CTRange;
            serialNumber: string;
          }
        >
      >();

    return result.data;
  }

  static async updateEquipmentProfileById(
    params: UpdateEquipmentProfilePayload,
  ) {
    const searchParams = new URLSearchParams();

    const response = await WebHttpClient.client
      .patch(`v3/equipment-profile/${params.equipmentProfileId}`, {
        searchParams,
        json: {
          equipmentId: params.equipmentId,
          equipmentProfile: params.equipmentProfile,
          systemProfile: params.systemProfile,
        },
      })
      .json<
        ApiResponse<
          xEquipmentProfiles.EquipmentProfile & {
            ctRange: keyof typeof CTRange;
            serialNumber: string;
          }
        >
      >();

    return response.data;
  }

  static async equipmentProfileSetup(params: UpdateEquipmentProfilePayload) {
    const searchParams = new URLSearchParams();

    const response = await WebHttpClient.client
      .put(`v3/equipment-profile/${params.equipmentProfileId}`, {
        searchParams,
        json: {
          equipmentId: params.equipmentId,
          equipmentProfile: params.equipmentProfile,
          systemProfile: params.systemProfile,
        },
      })
      .json<
        ApiResponse<
          xEquipmentProfiles.EquipmentProfile & {
            ctRange: keyof typeof CTRange;
            serialNumber: string;
          }
        >
      >();

    return response.data;
  }

  static async upsertNotes(params: {
    pulseId: string;
    payload: {
      content: string;
      title: string;
      isPinned: boolean;
    };
  }): Promise<xEquipmentProfiles.EquipmentProfile> {
    const response = await WebHttpClient.client
      .post(`/v3/equipment-profile/${params.pulseId}/notes`, {
        json: {
          notes: params.payload,
        },
      })
      .json<ApiResponse<xEquipmentProfiles.EquipmentProfile>>();

    return response.data;
  }
}
