import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import { performanceIndicatorsKeys } from "@/core/factories/queryKeys.factory";
import {
  EquipmentPerformanceAggregationType,
  EquipmentPerformanceByBuildingResponseData,
  EquipmentPerformanceService,
} from "../../../_core/client";

export function useGetPerformanceIndicatorsQuery(
  equipmentId: string,
  aggregationType: EquipmentPerformanceAggregationType = EquipmentPerformanceAggregationType.Daily,
) {
  return useQuery({
    queryKey: performanceIndicatorsKeys.byEquipment(
      equipmentId,
      aggregationType,
    ),
    queryFn: () =>
      EquipmentPerformanceService.getEquipmentPerformanceByEquipmentId(
        equipmentId,
        aggregationType,
      ),
  });
}

export function useGetPerformanceIndicatorsByBuildingQuery(
  buildingId: string,
  aggregationType: EquipmentPerformanceAggregationType = EquipmentPerformanceAggregationType.Daily,
  options?: UseQueryOptions<EquipmentPerformanceByBuildingResponseData>,
) {
  return useQuery<EquipmentPerformanceByBuildingResponseData>({
    ...options,
    queryKey: performanceIndicatorsKeys.byBuilding(buildingId, aggregationType),
    queryFn: () =>
      EquipmentPerformanceService.getEquipmentPerformanceByBuildingId(
        buildingId,
        aggregationType,
      ),
  });
}
