import {
  UseInfiniteQueryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

import { ApiErrorResponse } from "@/core/types";
import { CBMQueryKeys } from "../queryKeys";
import {
  CBMService,
  GetCBMHistoryPayload,
  GetCBMHistoryRelapsesResponse,
  GetCBMInsightPayload,
} from "../services/client";

export function useGetAllCBMBuildingsQuery() {
  const query = useQuery({
    queryKey: CBMQueryKeys.buildingList,
    queryFn: CBMService.getAllCBMBuildings,
    refetchOnWindowFocus: true,
  });

  return query;
}

export function useGetCBMInsightPerEquipmentQuery(
  payload: GetCBMInsightPayload,
) {
  const query = useQuery({
    queryKey: CBMQueryKeys.cbmInsightsPerEquipment(
      payload.equipmentId,
      payload.buildingId,
    ),
    queryFn: () => CBMService.getCBMInsights(payload),
  });

  return query;
}

export function useGetCBMHistoryQuery(payload: GetCBMHistoryPayload) {
  const query = useQuery({
    queryKey: [
      CBMQueryKeys.cbmHistory(payload.equipmentId, payload.insightId),
      payload.equipmentId,
      payload.buildingId,
    ],
    queryFn: () => CBMService.getCBMHistory(payload),
  });

  return query;
}

export function useGetCBMConditionStatusQuery(params: {
  equipmentId?: string;
  buildingId?: string;
}) {
  const query = useQuery({
    queryKey: CBMQueryKeys.cbmConditionStatus(
      (params.equipmentId ?? params.buildingId) as string,
    ),
    queryFn: () =>
      CBMService.getCbmConditionStatus({
        ...params,
      }),
    refetchOnWindowFocus: false,
  });

  return query;
}

export function useGetCbmHistoryRelapsesPaginatedQuery(params: {
  cbmHistoryId: string;
  take?: number;
  options?: UseInfiniteQueryOptions<
    GetCBMHistoryRelapsesResponse,
    ApiErrorResponse,
    GetCBMHistoryRelapsesResponse
  >;
}) {
  return useInfiniteQuery<
    GetCBMHistoryRelapsesResponse,
    ApiErrorResponse,
    GetCBMHistoryRelapsesResponse
  >({
    queryKey: CBMQueryKeys.cbmHistoryRelapses(params.cbmHistoryId),
    queryFn: ({ pageParam }) =>
      CBMService.getCbmHistoryRelapses({
        cbmHistoryId: params.cbmHistoryId,
        take: params.take,
        cursor: pageParam,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.data?.[lastPage.data.length - 1]?.id ?? undefined,
    keepPreviousData: true,
    refetchOnWindowFocus: false,
    ...params.options,
  });
}
