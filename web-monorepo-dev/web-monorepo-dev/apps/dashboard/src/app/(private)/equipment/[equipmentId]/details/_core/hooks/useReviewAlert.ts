import { deviceAlertsQueryKeys } from "@nclarity/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { alertsKeys, equipmentKeys } from "@/core/factories/queryKeys.factory";
import { getSeveritySummaryForCorporateQueryDefinition } from "@/core/queries/alerts.queries";
import {
  buildingsQueryDefinition,
  getBuildingsConditionQueryDefinition,
} from "@/core/queries/buildings.queries";
import { AlertsService } from "@/core/services/alerts.service";

/** `ids` only feeds cache invalidation; defaults to the route params. */
export function useReviewAlert(ids?: {
  equipmentId?: string;
  alertId?: string;
}) {
  const routeParams = useParams<{
    equipmentId: string;
    insightId: string;
  }>();
  const equipmentId = ids?.equipmentId ?? routeParams.equipmentId;
  const alertId = ids?.alertId ?? routeParams.insightId;
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const queryClient = useQueryClient();
  const queryDef = getSeveritySummaryForCorporateQueryDefinition();
  const buildingsConditionQueryDef = getBuildingsConditionQueryDefinition();

  const buildingsListQueryDef = buildingsQueryDefinition();

  return useMutation({
    mutationFn: AlertsService.reviewAlert,
    mutationKey: ["reviewAlert"],
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: deviceAlertsQueryKeys.list(equipmentId),
      });
      queryClient.invalidateQueries({
        queryKey: alertsKeys.historyByAlertId(alertId, 0, 10),
      });
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.list,
      });
      queryClient.invalidateQueries({
        queryKey: queryDef.queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: alertsKeys.history(0, 10, equipmentId),
      });
      queryClient.invalidateQueries({
        queryKey: buildingsListQueryDef.queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: buildingsConditionQueryDef.queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: ["devices"],
        exact: false,
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        message: "Alert reviewed successfully",
        open: true,
        variant: "success",
      });
    },
    onError: () => {
      setFeedbackMessagesState({
        message: "Error reviewing alert, please try again later.",
        open: true,
        variant: "error",
      });
    },
  });
}
