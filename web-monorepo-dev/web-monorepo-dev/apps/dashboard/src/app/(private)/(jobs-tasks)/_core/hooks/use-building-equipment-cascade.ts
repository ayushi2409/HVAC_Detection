import { useEffect, useRef } from "react";

import type { EntityBuilding } from "../types/entities";
import { useEquipment } from "./use-equipment";

type BuildingEquipmentForm = {
  watch: (name: "buildingId") => string;
  setValue: (
    name: "equipmentId",
    value: string,
    options?: { shouldValidate?: boolean },
  ) => void;
};

export function useBuildingEquipmentCascade(
  form: BuildingEquipmentForm,
  buildings: EntityBuilding[],
  options?: { skipReset?: boolean },
) {
  const skipReset = options?.skipReset ?? false;
  const selectedBuildingId = form.watch("buildingId");
  const selectedBuilding = buildings.find((b) => b.id === selectedBuildingId);
  const { data: equipment, isLoading: isLoadingEquipment } = useEquipment(
    selectedBuilding?.id,
    selectedBuilding?.siteMappingId,
  );

  const previousBuildingId = useRef(selectedBuildingId);

  useEffect(() => {
    if (skipReset) return;

    if (previousBuildingId.current !== selectedBuildingId) {
      form.setValue("equipmentId", "", { shouldValidate: true });
      previousBuildingId.current = selectedBuildingId;
    }
  }, [selectedBuildingId, form, skipReset]);

  return {
    equipment,
    isLoadingEquipment,
    selectedBuilding,
    isBuildingSelected: Boolean(selectedBuildingId),
  };
}
