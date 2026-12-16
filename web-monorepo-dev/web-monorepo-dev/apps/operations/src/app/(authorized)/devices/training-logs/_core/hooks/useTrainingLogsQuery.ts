"use client";

import { useQuery } from "@tanstack/react-query";

import { useCorporationBuildings } from "@/app/(authorized)/devices/_core/filters/useCorporationBuildings";
import { TrainingLogsService } from "../service.client";
import { useTrainingLogsStore } from "../store";

export function useTrainingLogsQuery() {
  const { selectedCorporation, corporationQuery, selectedBuildingIds } =
    useCorporationBuildings(useTrainingLogsStore);

  const trainingLogsData = useQuery({
    enabled:
      selectedCorporation !== undefined && selectedBuildingIds.length > 0,
    queryKey: [
      "training-logs",
      "list",
      [...selectedBuildingIds].sort().join(","),
    ],
    queryFn: () =>
      TrainingLogsService.getTrainingLogs({
        buildingIds: selectedBuildingIds,
      }),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  return {
    selectedCorporation,
    corporationQuery,
    trainingLogsData,
  };
}
