import {
  UseInfiniteQueryOptions,
  UseQueryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import { alertsKeys } from "../factories/queryKeys.factory";
import {
  AlertHistoryByAlertIdResponse,
  AlertHistoryResponse,
  AlertsService,
  SeveritySummary,
} from "../services/alerts.service";

export function sortSeveritySelector(data: SeveritySummary): SeveritySummary {
  const sortExpected = [
    "critical",
    "moderate",
    "general",
    "reviewed",
    "stable",
  ];

  function getIndex(severity: string): number {
    return sortExpected.indexOf(severity);
  }

  const summary = data.summary;

  summary.sort((a, b) => getIndex(a.alertSeverity) - getIndex(b.alertSeverity));

  return { ...data, summary };
}

export function getSeveritySummaryForCorporateQueryDefinition(): UseQueryOptions<
  SeveritySummary,
  AxiosError,
  SeveritySummary
> {
  return {
    queryFn: AlertsService.getSeveritySummaryForCorporate,
    queryKey: alertsKeys.severitySummary,
  };
}

export function useGetSeveritySummaryForCorporateQuery(
  queryOptionsParams?: UseQueryOptions<
    SeveritySummary,
    AxiosError,
    SeveritySummary
  >,
) {
  const query = getSeveritySummaryForCorporateQueryDefinition();

  return useQuery<SeveritySummary, AxiosError, SeveritySummary>({
    ...queryOptionsParams,
    ...query,
    select: queryOptionsParams?.select ?? sortSeveritySelector,
  });
}

export function useListAlertsHistory(
  skip: number,
  optionsParam?: {
    equipmentId?: string;
  } & UseInfiniteQueryOptions<AlertHistoryResponse>,
) {
  const PAGE_SIZE = 10;
  const { equipmentId, ...options } = optionsParam || {};

  return useInfiniteQuery<AlertHistoryResponse>({
    ...options,
    queryFn: ({ pageParam }) =>
      AlertsService.getAlertsHistoryForCorporate({
        skip: pageParam ?? 0,
        limit: PAGE_SIZE,
        equipmentId,
      }),
    queryKey: alertsKeys.history(skip, PAGE_SIZE, equipmentId),
    getNextPageParam: (lastPage) => {
      if (lastPage.skip !== undefined && lastPage.count) {
        const possibleNextPageParam = PAGE_SIZE + lastPage.skip;

        return possibleNextPageParam <= lastPage.count
          ? possibleNextPageParam
          : undefined;
      }

      return undefined;
    },
  });
}

export function useGetAlertsHistoryByAlertIdQuery(
  params: {
    alertId: string;
    ruleId: string;
    equipmentId: string;
  },
  skip: number,
  options?: UseInfiniteQueryOptions<
    AlertHistoryByAlertIdResponse,
    AxiosError,
    AlertHistoryByAlertIdResponse
  >,
) {
  const PAGE_SIZE = 10;

  return useInfiniteQuery<
    AlertHistoryByAlertIdResponse,
    AxiosError,
    AlertHistoryByAlertIdResponse
  >({
    ...options,
    queryFn: ({ pageParam }) =>
      AlertsService.getAlertHistoryByAlertId({
        alertId: params.alertId,
        equipmentId: params.equipmentId,
        skip: pageParam,
        limit: PAGE_SIZE,
        ruleId: params.ruleId,
      }),
    queryKey: alertsKeys.historyByAlertId(params.alertId, skip, PAGE_SIZE),
    getNextPageParam: (lastPage) => {
      if (lastPage.skip !== undefined && lastPage.count) {
        const possibleNextPageParam = PAGE_SIZE + lastPage.skip;

        return possibleNextPageParam <= lastPage.count
          ? possibleNextPageParam
          : undefined;
      }

      return undefined;
    },
  });
}
