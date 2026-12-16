import { Equipment, xEquipmentProfiles } from "@nclarityai/contracts";

import { CTRange } from "@/app/(private)/equipment/_core/service.client";
import { chillerEquipmentInitials } from "../defaults/chillerEquipmentinitials";
import { ChillerEquipmentInputFormShape } from "../validations/chillerEquipmentFormSchema";

export const transformToChillerEquipmentForm = (
  // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
  equipment: Equipment & {
    profile: xEquipmentProfiles.EquipmentProfile & {
      ctRange: keyof typeof CTRange;
      serialNumber: string;
    };
  },
): ChillerEquipmentInputFormShape => {
  const system = equipment.profile.data.equipmentInfo.System;

  if (
    system.systemType !== xEquipmentProfiles.EquipmentInfoSystemType.Chiller
  ) {
    throw new Error("Invalid equipment type");
  }

  const isDefaultProfile = equipment.profile.isDefault;

  if (isDefaultProfile) {
    return {
      ...chillerEquipmentInitials,
      equipmentInfo: {
        ...chillerEquipmentInitials.equipmentInfo,
        equipmentId: equipment.id,
      },
    };
  }

  return {
    equipmentInfo: {
      equipmentId: equipment.id,
      System: {
        Name: system.Name ?? "",
        systemType: system.systemType,
        nominalTonnage: Number(system.nominalTonnage),
        ratedCapacity: Number(system.ratedCapacity),
        chillerPhase: system.chillerPhase!,
        chillerVoltage: system.chillerVoltage!,
        frequency: system.frequency,
      },
      manufacturer: system.manufacturer,
      serialNumber: system.modelNumber,
    },
    equipmentAge: equipment.profile.inServiceDate?.toString() ?? "",
    systemProfile: {
      profileName: equipment.profile.systemProfile.profileName ?? "",
      systemType: equipment.profile.systemProfile.systemType!,
      refMeteringDeviceType: equipment.profile.systemProfile
        .refMeteringDeviceType as unknown as xEquipmentProfiles.SystemProfileMeteringDeviceType,
      refrigerantId: Number(equipment.profile.systemProfile.refrigerantId),
      numberOfRefrigerantCircuits: equipment.profile.systemProfile
        .numberOfRefrigerantCircuits as number,
      compressorType: equipment.profile.systemProfile
        .compressorType as unknown as xEquipmentProfiles.CompressorType,
      capacityControl: equipment.profile.systemProfile
        .capacityControl as unknown as xEquipmentProfiles.CapacityControlType,
      oilLoop: equipment.profile.systemProfile.oilLoop as unknown as boolean,
    },
    ctRange: equipment.profile.ctRange,
    serialNumber: equipment.profile.serialNumber,
  };
};
