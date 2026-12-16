import { xEquipmentProfiles } from "@nclarityai/contracts";

export type SystemProfileRow = {
  label: string;
  value: string;
};

function getSystemTypeLabel(systemType: string): string {
  const systemTypeMap: Record<string, string> = {
    AirConditioning: "A/C",
    "Heat Pump": "H/P",
  };

  return systemTypeMap[systemType] ?? systemType;
}

export function mapSystemProfileRows(input: {
  equipmentProfile: xEquipmentProfiles.EquipmentProfile | null;
  areaServedDescriptions: string[];
  refrigerantName?: string | null;
}): SystemProfileRow[] {
  const { equipmentProfile, areaServedDescriptions, refrigerantName } = input;

  if (!equipmentProfile) {
    return [];
  }

  const systemProfile = equipmentProfile.systemProfile;
  const equipmentInfo = equipmentProfile.data?.equipmentInfo as
    | xEquipmentProfiles.EquipmentInfo
    | undefined;
  const system = equipmentInfo?.System;
  const equipmentSystemType = system?.systemType;
  const profileSystemTypeLabel = getSystemTypeLabel(
    systemProfile?.systemType ?? "",
  );

  let systemTypeValue = profileSystemTypeLabel;

  if (equipmentSystemType) {
    systemTypeValue = `${equipmentSystemType}, ${profileSystemTypeLabel}`;
  }

  const nominalTonnage = system?.nominalTonnage;
  const ratedCapacity = system?.ratedCapacity;

  const furnaceTypeValue =
    equipmentInfo?.kind === xEquipmentProfiles.ProfileDataKind.Packaged
      ? String(
          (system as xEquipmentProfiles.PackageSystemsEquipmentInfoSystem)
            .furnaceUnitType || "—",
        )
      : "—";

  const condenserVoltageValue =
    equipmentInfo?.kind === xEquipmentProfiles.ProfileDataKind.Chiller
      ? "—"
      : equipmentInfo?.Condenser?.NominalVoltage || "—";

  return [
    {
      label: "Area served",
      value:
        areaServedDescriptions.length > 0
          ? areaServedDescriptions.join(", ")
          : "—",
    },
    { label: "System type", value: systemTypeValue || "—" },
    {
      label: "Cooling capacity",
      value: nominalTonnage != null ? `${nominalTonnage} Tons` : "—",
    },
    { label: "Refrigerant", value: refrigerantName || "—" },
    {
      label: "Condenser type",
      value: systemProfile?.condenserEfficiencyValue || "—",
    },
    { label: "Condenser voltage", value: condenserVoltageValue },
    {
      label: "Indoor metering device",
      value: systemProfile?.meteringDeviceType || "—",
    },
    { label: "Furnace type", value: furnaceTypeValue },
    {
      label: "Heating capacity",
      value: ratedCapacity != null ? `${ratedCapacity} Btu` : "—",
    },
  ];
}
