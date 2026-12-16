type EquipmentProfileLike = {
  data?: unknown;
} | null;

type ScalarDeviceLink = {
  deviceId: string | null;
  pulseId: string | null;
};

type RelationDeviceLink = {
  device: { deviceId: string } | null;
};

export type EquipmentLabelSource = {
  id: string;
  profile?: EquipmentProfileLike;
  equipmentProfile?: EquipmentProfileLike;
} & (ScalarDeviceLink | RelationDeviceLink);

export const NO_DEVICE_LABEL = "No device";
export const UNNAMED_EQUIPMENT_LABEL = "Unnamed equipment";

function getProfileName(eq: EquipmentLabelSource): string | null {
  const profile = eq.profile ?? eq.equipmentProfile;
  const data = profile?.data as
    | { equipmentInfo?: { System?: { Name?: string | null } | null } | null }
    | undefined;
  const name = data?.equipmentInfo?.System?.Name?.trim();

  return name ? name : null;
}

export function getEquipmentPulseId(eq: EquipmentLabelSource): string | null {
  if ("device" in eq) {
    return eq.device?.deviceId.trim() || null;
  }

  if (eq.deviceId === null) {
    return null;
  }

  return eq.pulseId?.trim() || null;
}

export function getEquipmentDisplayName(eq: EquipmentLabelSource): string {
  const pulseId = getEquipmentPulseId(eq);
  const profileName = getProfileName(eq);
  const isNamed =
    profileName !== null && profileName !== eq.id && profileName !== pulseId;

  if (isNamed) {
    return profileName;
  }

  return pulseId ?? UNNAMED_EQUIPMENT_LABEL;
}

export function getEquipmentDeviceLabel(eq: EquipmentLabelSource): string {
  const pulseId = getEquipmentPulseId(eq);

  return pulseId ? `ID: ${pulseId}` : NO_DEVICE_LABEL;
}
