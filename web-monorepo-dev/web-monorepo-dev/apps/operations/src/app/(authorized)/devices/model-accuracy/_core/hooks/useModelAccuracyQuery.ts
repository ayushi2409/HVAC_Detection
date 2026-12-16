"use client";

import { useQuery } from "@tanstack/react-query";

import { selectIsDateRangeReady } from "@/app/(authorized)/devices/_core/filters/store";
import { useCorporationBuildings } from "@/app/(authorized)/devices/_core/filters/useCorporationBuildings";
import { ModelAccuracyService } from "../service.client";
import { useModelAccuracyStore } from "../store";

export function useModelAccuracyQuery() {
  const startDate = useModelAccuracyStore((state) => state.startDate);
  const endDate = useModelAccuracyStore((state) => state.endDate);
  const isDateRangeReady = useModelAccuracyStore(selectIsDateRangeReady);

  const { selectedCorporation, corporationQuery, selectedBuildingIds } =
    useCorporationBuildings(useModelAccuracyStore);

  const modelAccuracyData = useQuery({
    enabled:
      selectedCorporation !== undefined &&
      selectedBuildingIds.length > 0 &&
      isDateRangeReady,
    queryKey: [
      "model-accuracy",
      "list",
      [...selectedBuildingIds].sort().join(","),
      startDate ?? "",
      endDate ?? "",
    ],
    queryFn: () =>
      ModelAccuracyService.getModelAccuracy({
        buildingIds: selectedBuildingIds,
        startDate,
        endDate,
      }),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  return {
    selectedCorporation,
    corporationQuery,
    modelAccuracyData,
  };
}
