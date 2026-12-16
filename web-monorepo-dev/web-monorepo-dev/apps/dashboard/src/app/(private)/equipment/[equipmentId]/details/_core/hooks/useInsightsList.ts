import { useGetAlertsForEquipmentQuery } from "@nclarity/shared";
import { useParams } from "next/navigation";
import { useState } from "react";

export function useInsightsList() {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const alertsQuery = useGetAlertsForEquipmentQuery(equipmentId);
  const [shouldOpenHistoryDialog, setShouldOpenHistoryDialog] =
    useState<boolean>(false);

  return {
    alertsQuery,
    pulseAlertHistoryDialogState: {
      open: shouldOpenHistoryDialog,
      setOpen: setShouldOpenHistoryDialog,
    },
  };
}
