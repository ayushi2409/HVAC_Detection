import {
  UseInfiniteQueryOptions,
  UseQueryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import { buildingsQueryKeys } from "@/app/(private)/buildings/_core/queryKeys";
import BuildingsService, {
  BuildingsCondition,
  GetAllBuildingsResponse,
  GetAllBuildingsResponseData,
} from "../../app/(private)/buildings/_core/client";
import { buildingsKeys } from "../factories/queryKeys.factory";

export function buildingsQueryDefinition(
  options?: UseQueryOptions<
    GetAllBuildingsResponseData,
    AxiosError,
    GetAllBuildingsResponseData
  >,
): UseQueryOptions<
  GetAllBuildingsResponseData,
  AxiosError,
  GetAllBuildingsResponseData
> {
  const queryKey = buildingsQueryKeys.list;

  return {
    ...options,
    queryKey,
    queryFn: () => BuildingsService.getAllBuildings(),
  };
}

export function useGetAllBuildingsQuery(
  options?: UseQueryOptions<
    GetAllBuildingsResponseData,
    AxiosError,
    GetAllBuildingsResponseData
  >,
) {
  const queryDefinition = buildingsQueryDefinition(options);

  const query = useQuery<
    GetAllBuildingsResponseData,
    AxiosError,
    GetAllBuildingsResponseData
  >(queryDefinition);

  return query;
}

export function useGetAllBuildingsPaginatedQuery(
  take: number,
  nextCursor?: string,
  options?: UseInfiniteQueryOptions<
    GetAllBuildingsResponse,
    AxiosError,
    GetAllBuildingsResponse
  >,
) {
  return useInfiniteQuery<
    GetAllBuildingsResponse,
    AxiosError,
    GetAllBuildingsResponse
  >({
    ...options,
    queryKey: buildingsKeys.paginate(take, nextCursor),
    queryFn: ({ pageParam }) =>
      BuildingsService.getAllBuildingsPaginated(take, pageParam),
    getNextPageParam: (lastPage) => lastPage.pagination?.nextCursor,
    keepPreviousData: true,
    refetchOnWindowFocus: false,
  });
}

export function getBuildingsConditionQueryDefinition() {
  const queryKey = buildingsKeys.condition;

  return {
    queryKey,
    queryFn: BuildingsService.getBuildingsCondition,
  };
}

export function useGetBuildingsConditionQuery(
  options?: UseQueryOptions<
    BuildingsCondition[],
    AxiosError,
    BuildingsCondition[]
  >,
) {
  const queryDefinition = getBuildingsConditionQueryDefinition();

  const query = useQuery<
    BuildingsCondition[],
    AxiosError,
    BuildingsCondition[]
  >({
    ...options,
    ...queryDefinition,
  });

  return query;
}
