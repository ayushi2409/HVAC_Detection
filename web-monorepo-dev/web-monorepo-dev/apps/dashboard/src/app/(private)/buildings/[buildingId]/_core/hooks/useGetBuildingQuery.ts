import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

import BuildingsService, {
  BuildingWithCustomerAndContact,
} from "@/app/(private)/buildings/_core/client";
import { buildingsKeys } from "@/core/factories/queryKeys.factory";

export function getBuildingDetailQueryDefinition(buildingId: string) {
  const queryKey = buildingsKeys.detail(buildingId);

  return {
    queryKey,
    queryFn: () => BuildingsService.getBuilding(buildingId),
  };
}

export function useGetBuildingQuery(
  buildingId: string,
  options?: UseQueryOptions<
    BuildingWithCustomerAndContact,
    AxiosError,
    BuildingWithCustomerAndContact
  >,
) {
  const queryDefinition = getBuildingDetailQueryDefinition(buildingId);

  const query = useQuery<
    BuildingWithCustomerAndContact,
    AxiosError,
    BuildingWithCustomerAndContact
  >({
    ...options,
    ...queryDefinition,
  });

  return query;
}
