import { useQuery } from "@tanstack/react-query";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import type { EntityBuilding } from "../types/entities";

export function useBuildings() {
  const siteMappingsQuery = useQuery({
    queryKey: integrationsKeys.buildopsSiteMappings(),
    queryFn: () => IntegrationsService.getBuildOpsSiteMappings(),
  });

  const buildings: EntityBuilding[] = (siteMappingsQuery.data ?? [])
    .map((item) => ({
      id: item.building.id,
      name: item.building.name,
      isMapped: Boolean(item.mapping),
      siteMappingId: item.mapping?.id ?? null,
    }))
    // Mapped buildings first (so users pick a valid, mapped option before an
    // unmapped one that would just be disabled anyway), alphabetical within
    // each group. SelectField's own sortItems must be disabled wherever this
    // list is rendered, or it re-sorts alphabetically and discards this order.
    .sort((a, b) => {
      if (a.isMapped !== b.isMapped)
        return Number(b.isMapped) - Number(a.isMapped);

      return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });

  return {
    data: buildings,
    isLoading: siteMappingsQuery.isLoading,
    error: siteMappingsQuery.error,
  };
}
