import {
  getEquipmentDisplayName,
  type EquipmentLabelSource,
} from "@/core/helpers/getEquipmentDisplayName";

export function getEquipmentName(equipment: EquipmentLabelSource) {
  return getEquipmentDisplayName(equipment);
}
