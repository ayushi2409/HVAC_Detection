import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import { regionsKeys } from "@/core/factories/queryKeys.factory";
import {
  GetRegionsResponseData,
  RegionsService,
} from "@/core/services/regions.service";

export function getAllRegionsQueryDefinition(): UseQueryOptions<GetRegionsResponseData> {
  const queryKey = regionsKeys.list;

  return {
    queryKey,
    queryFn: RegionsService.getRegions,
  };
}

export function useGetAllRegions(
  options?: UseQueryOptions<GetRegionsResponseData>,
) {
  const queryDefinition = getAllRegionsQueryDefinition();

  const query = useQuery({
    ...options,
    ...queryDefinition,
  });

  return query;
}
