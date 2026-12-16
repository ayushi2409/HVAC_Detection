import { telemetryMath } from "@nclarity/shared";
import { Tooltip } from "@nclarity/ui";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import { DateTime } from "luxon";

import { useBuildingTimezone } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useBuildingTimezone";
import { GetEquipmentSnapshot } from "../services/client";
import { CircuitIndex } from "../types";
import { getCircuitDelta } from "../utils/helpers";
import { SelectionCriteriaTooltip } from "./telemetry-readings";

type IProps = {
  snapshotData: GetEquipmentSnapshot;
  circuits: number[];
};

export function CoolingSnapshotSidebar({ snapshotData, circuits }: IProps) {
  const { buildingTimezone } = useBuildingTimezone();

  const getCircuitDeltaValue = (i: number) => {
    const val = getCircuitDelta(snapshotData, i as CircuitIndex);

    return val && val !== "0" ? val : "N/A";
  };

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
          {DateTime.fromISO(snapshotData?.timestamp, {
            zone: buildingTimezone as string,
          }).toFormat("LLL dd, yyyy 'at' h:mm a")}
        </dd>

        <dt className="m-0 text-sm font-medium text-gray-500">
          Outdoor Air Temp
        </dt>

        <dd className="m-0 mb-4 text-base font-bold text-gray-900">
          {snapshotData?.outdoorAirTemp
            ? `${telemetryMath
                .unit(parseFloat(snapshotData.outdoorAirTemp), "degC")
                .toNumber("degF")
                .toFixed(0)} °F`
            : "N/A"}
        </dd>
        <dt className="m-0 text-sm font-medium text-gray-500">
          Time in Cooling
        </dt>

        <dd className="m-0 mb-4 text-base font-bold text-gray-900">
          {(Number(snapshotData?.timeInCooling) || 0) > 0
            ? `${snapshotData.timeInCooling} min`
            : "N/A"}
        </dd>

        <dt className="m-0 text-sm font-medium text-gray-500">Total Current</dt>

        <dd className="m-0 mb-4 text-base font-bold text-gray-900">
          {snapshotData?.totalAmps != null
            ? `${telemetryMath?.unit(`${snapshotData.totalAmps}`).format({
                precision: 1,
                notation: "fixed",
              })} amps`
            : "N/A"}
        </dd>

        {circuits.map((i) => (
          <div key={i}>
            <dt className="text-sm font-medium text-gray-500">
              Circuit {i} ΔP
            </dt>

            <dd className="m-0 mb-4 text-base font-bold text-gray-900">
              {getCircuitDeltaValue(i)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
