import ChartsService from "@/app/(private)/equipment/[equipmentId]/details/_core/service";
import EquipmentService from "@/app/(private)/equipment/_core/service.client";
import { pulsesKeys } from "@/core/factories/queryKeys.factory";
import EquipmentProfileService from "@/core/services/equipmentProfile.service";

export function getEquipmentProfileQueryDefinition(equipmentProfileId: string) {
  const queryKey = pulsesKeys.config(equipmentProfileId);

  return {
    queryKey,
    queryFn: () =>
      EquipmentProfileService.getEquipmentProfile(equipmentProfileId),
  };
}

export const equipmentNotesQueryKeys = {
  listAllByEquipmentId: (equipmentId: string) => [
    "equipmentNotes",
    "list",
    equipmentId,
  ],
};

export function getEquipmentNotesQueryDefinition(equipmentId: string) {
  const queryKey = equipmentNotesQueryKeys.listAllByEquipmentId(equipmentId);

  return {
    queryKey,
    queryFn: () => EquipmentService.getNotesByEquipmentId(equipmentId),
  };
}

export function getChartsMeasuresQueryKey() {
  return ["telemetry", "measures"];
}

export function getChartsMeasuresQuery() {
  const queryKey = getChartsMeasuresQueryKey();

  return {
    queryKey,
    queryFn: ChartsService.getChartMeasures,
  };
}
