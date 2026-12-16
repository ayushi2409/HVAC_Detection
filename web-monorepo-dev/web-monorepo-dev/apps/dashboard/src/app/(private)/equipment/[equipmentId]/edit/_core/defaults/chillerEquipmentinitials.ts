import {
  SystemProfileSystemType,
  xEquipmentProfiles,
} from "@nclarityai/contracts";

import { ChillerEquipmentInputFormShape } from "@/app/(private)/equipment/[equipmentId]/edit/_core/validations/chillerEquipmentFormSchema";
import { CTRange } from "@/app/(private)/equipment/_core/service.client";

export const chillerEquipmentInitials = {
  equipmentInfo: {
    equipmentId: undefined,
    System: {
      systemType: xEquipmentProfiles.EquipmentInfoSystemType.Chiller,
      nominalTonnage: 10,
      ratedCapacity: 120000,
      chillerPhase: undefined,
      chillerVoltage: undefined,
      Name: undefined,
      frequency: undefined,
    },
    manufacturer: undefined,
    serialNumber: undefined,
  },
  equipmentAge: undefined,
  ctRange: CTRange.ZeroToOneHundredAmps,
  serialNumber: undefined,
  systemProfile: {
    profileName: undefined,
    systemType: SystemProfileSystemType.AirCooled,
    refMeteringDeviceType: undefined,
    refrigerantId: undefined,
    numberOfRefrigerantCircuits: undefined,
    compressorType: undefined,
    capacityControl: undefined,
    oilLoop: undefined,
  },
} as unknown as ChillerEquipmentInputFormShape;
