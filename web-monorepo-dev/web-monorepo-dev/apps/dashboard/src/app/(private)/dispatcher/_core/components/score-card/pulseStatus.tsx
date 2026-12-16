import { DeviceStatusBadge } from "@nclarity/shared";
import { DateTime } from "luxon";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import { ConditionChip } from "@/app/(private)/equipment/_core/components/conditionChip";
import { DateRenderer } from "@/components/DateRenderer/component";
import { useGetAllEquipmentQuery } from "@/core/queries/equipment.queries";
import { scoreCardStore } from "../../hooks/scoreCardStore";

export function PulseStatus() {
  const { data } = useSyncExternalStore(
    scoreCardStore.subscribe,
    scoreCardStore.getState,
  );

  const equipmentQuery = useGetAllEquipmentQuery();

  if (!data) {
    return null;
  }

  const equipment = equipmentQuery.data?.data.find(
    (equipment) => equipment.id === data.equipmentId,
  );

  return (
    <div>
      <h2 className="text-brand col-span-3 mb-0 text-lg">Pulse status</h2>
      <dl>
        <div className="mb-2">
          <dt className="inline-block font-semibold">Status:</dt>
          <dd className="ml-2 inline-block">
            {equipment ? (
              <DeviceStatusBadge deviceId={equipment.pulseId} />
            ) : (
              "Unknown"
            )}
          </dd>
        </div>
        <div className="mb-2">
          <dt className="inline-block font-semibold">Condition:</dt>
          <dd className="ml-2 inline-block">
            {equipment ? (
              <ConditionChip condition={equipment.statusRecord.condition} />
            ) : (
              "Unknown"
            )}
          </dd>
        </div>
        <div className="mb-2">
          <dt className="inline-block font-semibold">Installed:</dt>
          <dd className="ml-2 inline-block">
            <DateRenderer
              millis={
                equipment?.equipmentProfile?.inServiceDate
                  ? DateTime.fromISO(
                      equipment.equipmentProfile?.inServiceDate?.toString() ??
                        "",
                    ).toMillis()
                  : 0
              }
            />
          </dd>
        </div>
      </dl>
    </div>
  );
}
