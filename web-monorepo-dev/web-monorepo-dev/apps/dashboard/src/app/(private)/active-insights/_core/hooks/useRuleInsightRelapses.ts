"use client";

import {
  AlertsService as DeviceAlertsService,
  deviceAlertsQueryKeys,
  type AlertRelapseMetadata,
} from "@nclarity/shared";
import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";

import { useGetAlertsHistoryByAlertIdQuery } from "@/core/queries/alerts.queries";
import type { AlertHistoryByAlertId } from "@/core/services/alerts.service";

export type RuleInsightTrip = {
  trip: AlertHistoryByAlertId;
  relapses: AlertRelapseMetadata | undefined;
  isRelapsesLoading: boolean;
};

type UseRuleInsightRelapsesParams = {
  alertId: string;
  ruleId: string;
  equipmentId: string;
  fetchRelapses: boolean;
};

export function useRuleInsightRelapses(params: UseRuleInsightRelapsesParams) {
  const { alertId, ruleId, equipmentId, fetchRelapses } = params;

  const historyQuery = useGetAlertsHistoryByAlertIdQuery(
    { alertId, ruleId, equipmentId },
    0,
    { enabled: Boolean(alertId && ruleId && equipmentId) },
  );

  const trips = useMemo(
    () => historyQuery.data?.pages.flatMap((page) => page?.data ?? []) ?? [],
    [historyQuery.data],
  );

  const relapseResults = useQueries({
    queries: trips.map((trip) => ({
      queryKey: deviceAlertsQueryKeys.listRelapses(trip.id),
      queryFn: () => DeviceAlertsService.getAlertRelapses({ alertId: trip.id }),
      enabled: fetchRelapses,
      retry: false,
    })),
  });

  const items: RuleInsightTrip[] = trips.map((trip, index) => ({
    trip,
    relapses: relapseResults[index]?.data,
    isRelapsesLoading: relapseResults[index]?.isInitialLoading ?? false,
  }));

  return {
    historyQuery,
    items,
    tripCount: historyQuery.data?.pages.at(-1)?.count ?? trips.length,
  };
}
