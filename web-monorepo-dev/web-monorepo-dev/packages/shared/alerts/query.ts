import { useQuery } from "@tanstack/react-query";

import { AlertsService } from "./service";

export const deviceAlertsQueryKeys = {
  list: (equipmentId: string) => ["alerts", "list", "equipment", equipmentId],
  listRelapses: (alertId: string) => ["alerts", "listRelapses", alertId],
};

export function useGetAlertsForEquipmentQuery(
  equipmentId: string,
  options = {},
) {
  const queryKey = deviceAlertsQueryKeys.list(equipmentId);

  return useQuery({
    queryKey,
    queryFn: () => AlertsService.getUnresolvedAlerts(equipmentId),
    refetchOnWindowFocus: false,
    ...options,
  });
}

export const deviceAiFaultsQueryKeys = {
  list: (equipmentId: string) => ["aiFaults", "list", "equipment", equipmentId],
};

export function useGetUnresolvedAiFaultsQuery(
  equipmentId: string,
  options = {},
) {
  const queryKey = deviceAiFaultsQueryKeys.list(equipmentId);

  return useQuery({
    queryKey,
    queryFn: () => AlertsService.getUnresolvedAiFaults(equipmentId),
    refetchOnWindowFocus: false,
    ...options,
  });
}

export function useGetAlertRelapsesQuery(params: { alertId: string }) {
  const queryKey = deviceAlertsQueryKeys.listRelapses(params.alertId);

  return useQuery({
    queryKey,
    queryFn: () => AlertsService.getAlertRelapses(params),
    retry: false,
  });
}
