import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

import { regionsKeys } from "../factories/queryKeys.factory";
import {
  GetRegionsResponseData,
  RegionsService,
} from "../services/regions.service";

export function useGetRegionsQuery(
  options?: UseQueryOptions<
    GetRegionsResponseData,
    AxiosError,
    GetRegionsResponseData
  >,
) {
  const regionsKey = regionsKeys.list;

  return useQuery<GetRegionsResponseData, AxiosError, GetRegionsResponseData>({
    ...options,
    queryKey: regionsKey,
    queryFn: RegionsService.getRegions,
  });
}
