import { Tooltip } from "@nclarity/ui";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import { DateTime } from "luxon";

import { useBuildingTimezone } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useBuildingTimezone";
import { GetEquipmentSnapshot } from "../services/client";
import { SelectionCriteriaTooltip } from "./telemetry-readings";

type IProps = {
  snapshotData: GetEquipmentSnapshot;
};

export function HeatingSnapshotSidebar({ snapshotData }: IProps) {
  const { buildingTimezone } = useBuildingTimezone();

  return (
    <div className="flex h-full flex-col gap-4 rounded-xl border border-solid border-gray-200 bg-white p-6">
      <div className="flex items-center gap-2">
        <h4 className="m-0 p-0 text-lg font-bold text-gray-900">
          Selection Criteria
        </h4>
        <Tooltip
          title={<SelectionCriteriaTooltip />}
          fixedHeight={false}
          variant="white"
        >
          <InformationCircleIcon className="h-5 w-5 text-gray-400" />
        </Tooltip>
      </div>

      <dl className="m-0">
        <dt className="m-0 text-sm font-medium text-gray-500">Snapshot Time</dt>
        <dd className="m-0 mb-4 text-base font-bold text-gray-900">
          {snapshotData?.timestamp
            ? DateTime.fromISO(snapshotData.timestamp, {
                zone: buildingTimezone as string,
              }).toFormat("LLL dd, yyyy 'at' h:mm a")
            : "N/A"}
        </dd>
        <dt className="m-0 text-sm font-medium text-gray-500">T</dt>
        <dd className="m-0 mb-4 text-base font-bold text-gray-900">
          {snapshotData?.telemetryData?.deltaTf || "-"}
        </dd>

        <dt className="m-0 text-sm font-medium text-gray-500">
          Time in Heating
        </dt>
        <dd className="m-0 mb-4 text-base font-bold text-gray-900">
          {snapshotData?.telemetryData?.timeInHeating
            ? `${snapshotData.telemetryData.timeInHeating} min`
            : "N/A"}
        </dd>
        <dt className="m-0 text-sm font-medium text-gray-500">Total Current</dt>
        <dd className="m-0 mb-4 text-base font-bold text-gray-900">
          {snapshotData?.totalAmps ? `${snapshotData.totalAmps} amps` : "N/A"}
        </dd>
      </dl>
    </div>
  );
}

export default HeatingSnapshotSidebar;
