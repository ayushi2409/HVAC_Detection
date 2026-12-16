import { useQuery } from "@tanstack/react-query";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import BuildingsService from "@/app/(private)/buildings/_core/client";
import { buildingsKeys } from "@/core/factories/queryKeys.factory";
import { getEquipmentDisplayName } from "@/core/helpers/getEquipmentDisplayName";
import type { EntityEquipment } from "../types/entities";

export function useEquipment(
  buildingId?: string,
  siteMappingId?: string | null,
) {
  const equipmentQuery = useQuery({
    queryKey: buildingsKeys.equipment(buildingId ?? ""),
    queryFn: () =>
      BuildingsService.getEquipmentForBuilding(buildingId as string),
    enabled: Boolean(buildingId),
  });

  const assetMappingsQuery = useQuery({
    queryKey: integrationsKeys.buildopsAssetMappings(siteMappingId ?? null),
    queryFn: () =>
      IntegrationsService.getAssetMappings(siteMappingId as string),
    enabled: Boolean(siteMappingId),
  });

  const equipment: EntityEquipment[] = (equipmentQuery.data ?? [])
    .map((item) => {
      const assetMapping = (assetMappingsQuery.data ?? []).find(
        (m) => m.equipment.id === item.id,
      );

      return {
        id: item.id,
        name: getEquipmentDisplayName(item),
        isMapped: Boolean(assetMapping?.mapping),
      };
    })
    // Mapped equipment first (so users pick a valid, mapped option before an
    // unmapped one that would just be disabled anyway), alphabetical within
    // each group. SelectField's own sortItems must be disabled wherever this
    // list is rendered, or it re-sorts alphabetically and discards this order.
    .sort((a, b) => {
      if (a.isMapped !== b.isMapped)
        return Number(b.isMapped) - Number(a.isMapped);

      return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });

  return {
    data: equipment,
    isLoading: equipmentQuery.isLoading || assetMappingsQuery.isLoading,
    error: equipmentQuery.error ?? assetMappingsQuery.error,
  };
}
