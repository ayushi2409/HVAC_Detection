import { xEquipmentProfiles } from "@nclarityai/contracts";
import { DateTime } from "luxon";

import { EquipmentProfileOutputFormShape } from "@/app/(private)/equipment/[equipmentId]/edit/_core/validations";
import { CTRange } from "@/app/(private)/equipment/_core/service.client";

export function transformToEquipmentProfile(
  // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
  values: EquipmentProfileOutputFormShape,
  initialEquipmentProfile: xEquipmentProfiles.EquipmentProfile & {
    ctRange: keyof typeof CTRange;
    serialNumber: string;
  },
): xEquipmentProfiles.EquipmentProfile & {
  ctRange: keyof typeof CTRange;
  serialNumber: string;
} {
  const systemProfile = {
    ...initialEquipmentProfile.systemProfile,
    ...values.systemInformation,
  };

  if (systemProfile.id === "custom") {
    systemProfile.isDefault = false;
  }

  const payload = {
    data: {
      alertConfiguration: values.alertConfiguration,
      equipmentInfo: values.equipmentInfo,
    },
    oaSensorOptional: values.oaSensorOptional !== "sensors",
    voltsSensorOptional: values.voltsSensorOptional !== "sensors",
  };

  const v2Payload = {
    ...initialEquipmentProfile,
    ...payload,
    inServiceDate: values.ts_inservice
      ? DateTime.fromMillis(parseInt(values.ts_inservice, 10)).toISO()
      : null,
    systemProfileId: systemProfile.id.toString(),
    systemProfile,
    ctRange: values.ctRange,
    serialNumber: values.serialNumber,
  } as unknown as xEquipmentProfiles.EquipmentProfile & {
    ctRange: keyof typeof CTRange;
    serialNumber: string;
  }; // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.

  return v2Payload;
}
