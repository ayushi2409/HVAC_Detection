import { xEquipmentProfiles } from "@nclarityai/contracts";

import { CTRange } from "@/app/(private)/equipment/_core/service.client";
import { UpdateEquipmentProfilePayload } from "@/core/services/equipmentProfile.service";
import { ChillerEquipmentOutputFormShape } from "../validations/chillerEquipmentFormSchema";

// Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
type EquipmentProfileWithCTRange = xEquipmentProfiles.EquipmentProfile & {
  ctRange: keyof typeof CTRange;
  serialNumber: string;
};

export const transformToEquipmentProfile = (
  values: ChillerEquipmentOutputFormShape,
  equipmentProfileInitial: EquipmentProfileWithCTRange,
): Pick<
  UpdateEquipmentProfilePayload,
  "equipmentProfile" | "systemProfile"
> => {
  const { systemProfile: initialSystemProfile, ...equipmentProfile } =
    equipmentProfileInitial;

  const systemProfile: xEquipmentProfiles.SystemProfile = {
    ...initialSystemProfile,
    ...values.systemProfile,
    id: initialSystemProfile.isDefault ? "custom" : initialSystemProfile.id,
    isDefault: initialSystemProfile.isDefault
      ? false
      : initialSystemProfile.isDefault,
  } as unknown as xEquipmentProfiles.SystemProfile;

  const equipmentProfilePayload = {
    ...equipmentProfile,
    data: {
      ...equipmentProfile.data,
      equipmentInfo: {
        ...equipmentProfile.data.equipmentInfo,
        kind: equipmentProfile.data.equipmentInfo.kind,
        System: {
          ...equipmentProfile.data.equipmentInfo.System,
          ...values.equipmentInfo.System,
          systemType: xEquipmentProfiles.EquipmentInfoSystemType.Chiller,
          frequency: values.equipmentInfo.System.frequency,
        },
      },
    },
    inServiceDate: values.equipmentAge
      ? new Date(parseInt(values.equipmentAge, 10))
      : null,
    ctRange: values.ctRange,
    serialNumber: values.serialNumber,
  } as unknown as EquipmentProfileWithCTRange; // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.

  return {
    equipmentProfile: equipmentProfilePayload,
    systemProfile,
  };
};
