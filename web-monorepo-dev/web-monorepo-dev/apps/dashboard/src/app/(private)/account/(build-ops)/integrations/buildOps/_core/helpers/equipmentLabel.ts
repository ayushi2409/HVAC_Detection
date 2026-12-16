import {
  getEquipmentDisplayName,
  getEquipmentPulseId,
  type EquipmentLabelSource,
} from "@/core/helpers/getEquipmentDisplayName";
import type { Equipment } from "../types/types";

export { NO_DEVICE_LABEL } from "@/core/helpers/getEquipmentDisplayName";

export function toMappingEquipment(eq: EquipmentLabelSource): Equipment {
  return {
    id: eq.id,
    name: getEquipmentDisplayName(eq),
    pulseId: getEquipmentPulseId(eq),
  };
}
