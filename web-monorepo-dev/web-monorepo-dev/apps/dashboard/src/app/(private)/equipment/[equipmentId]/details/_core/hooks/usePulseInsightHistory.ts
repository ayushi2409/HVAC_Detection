import { DateTime } from "luxon";
import { useParams, useRouter } from "next/navigation";

import { useListAlertsHistory } from "@/core/queries/alerts.queries";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";
import { AlertHistoryResponseData } from "@/core/services/alerts.service";

export function useEquipmentInsightsHistory(setClose: (open: boolean) => void) {
  const router = useRouter();
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const equipmentQuery = useGetEquipmentByIdQuery(equipmentId);
  const alertsHistoryQuery = useListAlertsHistory(0, {
    equipmentId,
  });

  const alerts =
    alertsHistoryQuery.data?.pages.flatMap<AlertHistoryResponseData>(
      (page) => page.data,
    ) ?? [];

  const onItemClick = (millis: number) => {
    const date = DateTime.fromMillis(millis);

    const searchParams = new URLSearchParams();

    searchParams.set("from", date.minus({ minutes: 30 }).toISO());
    searchParams.set("to", date.plus({ minutes: 30 }).toISO());
    searchParams.set(
      "equipmentProfileId",
      equipmentQuery.data?.documentId as string,
    );

    router.push(`/equipment/${equipmentId}/details?${searchParams.toString()}`);
    setClose(false);
  };

  const alertsFiltered = alerts.filter((item) => !!item.ruleset);

  return {
    alertsHistoryQuery,
    alerts: alertsFiltered,
    onItemClick,
  };
}
