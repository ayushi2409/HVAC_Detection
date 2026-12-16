import {
  deviceAlertsQueryKeys,
  useGetAlertsForEquipmentQuery,
} from "@nclarity/shared";
import { toast } from "@nclarity/ui";
import { AlertHistory, AlertHistoryRelapse } from "@nclarityai/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { DateTime } from "luxon";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";

import { alertsKeys, equipmentKeys } from "@/core/factories/queryKeys.factory";
import { getSeveritySummaryForCorporateQueryDefinition } from "@/core/queries/alerts.queries";
import {
  buildingsQueryDefinition,
  getBuildingsConditionQueryDefinition,
} from "@/core/queries/buildings.queries";
import { appInsights } from "@/tooling/AppInsights";
import { useGetEquipmentByIdQuery } from "../../../core/queries/equipment.queries";
import {
  AlertWithRuleSet,
  AlertsService,
} from "../../../core/services/alerts.service";

/** `ids` defaults to the URL params the insight modal navigates with. */
export function useInsightDetail(ids?: {
  equipmentId?: string;
  alertId?: string;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const modalInsightId = searchParams.get("insightId");
  const equipmentId = ids?.equipmentId ?? searchParams.get("equipmentId");
  const insightId = ids?.alertId ?? modalInsightId;
  const queryClient = useQueryClient();
  const alertsQuery = useGetAlertsForEquipmentQuery(equipmentId as string);
  const equipmentQuery = useGetEquipmentByIdQuery(equipmentId as string);

  const isOpen = Boolean(modalInsightId);

  const alertsResult = alertsQuery.data ?? [];
  const selectedAlert = alertsResult?.find(
    (alert) => alert.id === (insightId as string),
  );
  const toastId = useRef<string | undefined>(undefined);

  const resolveAlertMutation = useMutation<
    AlertWithRuleSet,
    AxiosError,
    {
      alertId: string;
      deviceId: string;
      ruleId: string;
      equipmentId: string;
      feedback?: string;
    }
  >({
    mutationFn: AlertsService.resolveAlert,
    mutationKey: ["resolveAlert"],
    onMutate: () => {
      toastId.current = toast.loading("Resolving alert...", {
        dismissible: false,
      }) as string;
    },
    onSettled: () => {
      const queryDef = getSeveritySummaryForCorporateQueryDefinition();
      const buildingsConditionQueryDef = getBuildingsConditionQueryDefinition();
      const buildingsListQueryDef = buildingsQueryDefinition();

      queryClient.invalidateQueries({
        queryKey: deviceAlertsQueryKeys.list(equipmentId!),
      });
      queryClient.invalidateQueries({
        queryKey: alertsKeys.historyByAlertId(selectedAlert?.id ?? "", 0, 10),
      });
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.list,
      });
      queryClient.invalidateQueries({
        queryKey: queryDef.queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: alertsKeys.history(0, 10, equipmentId!),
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
      toast.success("Alert resolved successfully", {
        id: toastId.current,
      });

      // Only the modal navigated here, so only it should navigate away.
      if (isOpen) {
        router.back();
      }
    },
    onError: (error) => {
      toast.error("Unable to resolve alert", {
        id: toastId.current,
      });

      appInsights.trackException({
        exception: error,
        properties: {
          alertId: selectedAlert?.id,
          deviceId: selectedAlert?.deviceId,
          ruleId: selectedAlert?.ruleId,
          equipmentId: selectedAlert?.equipmentId,
        },
      });
    },
  });

  return {
    alertHistoryDialogState: {
      open: isOpen,
      setClose: () => router.back(),
    },
    selectedAlert,
    equipmentQuery,
    resolveAlertMutation,
  };
}

export function convertMinutesToTime(minutes: number): string {
  const minutesRounded = Math.round(minutes);

  if (minutesRounded === 0) {
    return "1 minute";
  }

  if (minutesRounded < 60) {
    return `${minutesRounded} minutes`;
  } else if (minutesRounded < 1440) {
    const hours = Math.floor(minutesRounded / 60);

    return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  } else {
    const days = Math.floor(minutesRounded / 1440);

    return `${days} ${days === 1 ? "day" : "days"}`;
  }
}

export function calculateElapsedTime(
  relapse: AlertHistoryRelapse[],
  triggerTimestamp: number,
) {
  const timestamps: number[] =
    relapse.flatMap((relapse) => relapse.timestamp) ?? [];

  let formattedTime: string | null = null;

  const lastTriggerTimestamp = Math.max(...[triggerTimestamp, ...timestamps]);
  const firstTriggerDate = DateTime.fromMillis(triggerTimestamp);
  const lastTriggerDate = DateTime.fromMillis(lastTriggerTimestamp);

  const elapsedTimeInState = lastTriggerDate.diff(firstTriggerDate, "minutes");

  formattedTime = convertMinutesToTime(
    parseInt(elapsedTimeInState.minutes.toFixed(0), 10),
  );

  return {
    formattedTime,
    lastTriggerDate,
  };
}

export function getSetsOutput(historyItem: AlertHistory): {
  setsOutput: AlertHistoryRelapse["triggerValues"]["setsOutput"];
  triggerValues: AlertHistory["triggerValues"] & { telemetryId?: string };
} {
  let setsOutput = historyItem.triggerValues.setsOutput ?? [];
  let lastTriggerValues = historyItem.triggerValues;

  if (historyItem.relapses) {
    const sortedRelapses = historyItem.relapses.toSorted((a, b) => {
      return a.timestamp - b.timestamp;
    });

    const lastRelapse = sortedRelapses[sortedRelapses.length - 1];

    setsOutput = lastRelapse.triggerValues.setsOutput ?? [];
    lastTriggerValues = lastRelapse.triggerValues;
  }

  return { setsOutput, triggerValues: lastTriggerValues };
}
