"use client";

import { useQuery } from "@tanstack/react-query";

import { selectIsDateRangeReady } from "@/app/(authorized)/devices/_core/filters/store";
import { useCorporationBuildings } from "@/app/(authorized)/devices/_core/filters/useCorporationBuildings";
import { sensorQualityQueryKeys } from "../queryKeys";
import { SensorQualityService } from "../service.client";
import { useSensorQualityStore } from "../store";

export function useSensorQualityQuery() {
  const startDate = useSensorQualityStore((state) => state.startDate);
  const endDate = useSensorQualityStore((state) => state.endDate);
  // Stays false while the range is incomplete or out of order.
  const isDateRangeReady = useSensorQualityStore(selectIsDateRangeReady);

  const { selectedCorporation, corporationQuery, selectedBuildingIds } =
    useCorporationBuildings(useSensorQualityStore);

  const sensorQualityData = useQuery({
    enabled:
      selectedCorporation !== undefined &&
      selectedBuildingIds.length > 0 &&
      isDateRangeReady,
    queryKey: sensorQualityQueryKeys.list(
      selectedBuildingIds,
      startDate,
      endDate,
    ),
    queryFn: () =>
      SensorQualityService.getMissingSensorFields({
        buildingIds: selectedBuildingIds,
        startDate,
        endDate,
      }),
    // Heavy (60s) call — serve cached results and avoid refetching on every
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  return {
    selectedCorporation,
    corporationQuery,
    sensorQualityData,
  };
}
