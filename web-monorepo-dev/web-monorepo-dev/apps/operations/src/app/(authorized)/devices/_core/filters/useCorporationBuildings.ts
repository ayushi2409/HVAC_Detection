"use client";

import { useMemo } from "react";

import { useGetCorporationQuery } from "@/app/(authorized)/devices/_core/hooks/useGetCorporationQuery";
import { BuildingFiltersStore } from "./store";

export function useCorporationBuildings(store: BuildingFiltersStore) {
  const useStore = store;
  const selectedCorporation = useStore((state) => state.selectedCorporation);
  const selectedBuilding = useStore((state) => state.selectedBuilding);
  const corporationQuery = useGetCorporationQuery(
    selectedCorporation?.id?.toString(),
  );

  const buildings = useMemo(() => {
    if (!corporationQuery.data) {
      return [];
    }

    return corporationQuery.data.customers
      .map((customer) => customer.customerBuildings)
      .flat();
  }, [corporationQuery.data]);

  const selectedBuildingIds = useMemo(() => {
    if (!selectedCorporation || !corporationQuery.data) {
      return [];
    }

    if (selectedBuilding) {
      return [selectedBuilding.id];
    }

    return buildings.map((building) => building.id);
  }, [selectedCorporation, corporationQuery.data, selectedBuilding, buildings]);

  return {
    selectedCorporation,
    selectedBuilding,
    corporationQuery,
    buildings,
    selectedBuildingIds,
  };
}
