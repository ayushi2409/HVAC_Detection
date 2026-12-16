import { useGetAlertsHistoryByAlertIdQuery } from "@/core/queries/alerts.queries";

export function useHistoryList(params: {
  alertId?: string;
  ruleId: string;
  equipmentId: string;
}) {
  const alertHistoryQuery = useGetAlertsHistoryByAlertIdQuery(
    {
      alertId: params.alertId!,
      equipmentId: params.equipmentId,
      ruleId: params.ruleId,
    },
    0,
    {
      enabled: !!params.alertId,
    },
  );

  return {
    alertHistoryQuery,
  };
}
