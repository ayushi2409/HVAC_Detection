import {
  UnresolvedAlert,
  useGetAlertsForEquipmentQuery,
} from "@nclarity/shared";
import { AlertTriggerStatus } from "@nclarityai/contracts";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import { useGetAllEquipmentQuery } from "@/core/queries/equipment.queries";
import { scoreCardStore } from "../../hooks/scoreCardStore";
import { AlertChip } from "./alertChip";

export function InsightsReviewed() {
  const { data } = useSyncExternalStore(
    scoreCardStore.subscribe,
    scoreCardStore.getState,
  );
  const equipmentQuery = useGetAllEquipmentQuery();
  const equipment = equipmentQuery.data?.data.find(
    (equipment) => equipment.id === data?.equipmentId,
  );
  const alertsQuery = useGetAlertsForEquipmentQuery(equipment?.id ?? "");

  if (!data) {
    return null;
  }

  let reviewedAlerts: UnresolvedAlert[] | undefined = undefined;

  if (alertsQuery.data) {
    reviewedAlerts = alertsQuery?.data.filter(
      (alert) => alert.status === AlertTriggerStatus.REVIEWED,
    );
  }

  return (
    <div>
      <h2 className="text-brand col-span-3 mb-2 text-lg">Insights reviewed</h2>
      {alertsQuery.isLoading ? (
        <div className="flex animate-pulse flex-row items-center gap-x-2">
          <div className="h-6 w-16 rounded-md bg-gray-200" />
          <div className="h-6 w-16 rounded-md bg-gray-200" />
        </div>
      ) : null}
      {reviewedAlerts?.length === 0 ? (
        <p className="mt-0 text-sm text-gray-700">
          No reviewed insights for this equipment yet. They will appear here
          once they are reviewed.
        </p>
      ) : null}
      <div className="space-x-2 space-y-2">
        {reviewedAlerts?.map((reviewedAlert) => {
          return (
            <AlertChip
              key={`${reviewedAlert.id}${reviewedAlert.triggeredAt}`}
              alert={reviewedAlert}
            />
          );
        })}
      </div>
    </div>
  );
}
