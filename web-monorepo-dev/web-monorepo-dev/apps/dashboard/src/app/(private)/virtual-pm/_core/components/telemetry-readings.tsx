import { SnapshotTelemetryDetails } from "@/app/(private)/virtual-pm/_core/components/detailed-telemetry-readings";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";
import { GetEquipmentSnapshot } from "../services/client";
import {
  VpmType,
  useInspectedEquipmentStore,
} from "../store/inspected-equipment";
import { CoolingSnapshotSidebar } from "./cooling-section-criteria";
import HeatingSelectionCriteria from "./heating-selection-criteria";

type IProps = {
  snapshotData: GetEquipmentSnapshot;
};

export function SelectionCriteriaTooltip() {
  return (
    <div className="space-y-3 text-sm">
      <p className="font-semibold">Primary Selection (High Confidence Data)</p>
      <p>
        The system first searches for a snapshot where the unit meets strict
        criteria, indicating it was running at or near its full cooling
        capacity:
      </p>
      <ul className="ml-4 list-disc">
        <li>
          <strong>Run Time:</strong> The unit was running in cooling mode for 5
          minutes or more.
        </li>
        <li>
          <strong>Load:</strong> The total current draw (Amps) was 6 or more.
        </li>
        <li>
          <strong>Circuit Pressure:</strong> All active cooling circuits must
          show a ΔP of 100 or more.
        </li>
      </ul>
      <p>
        If multiple snapshots meet these criteria, the system selects the one
        with the highest outdoor air temperature.
      </p>
      <hr />
      <div>
        <p className="font-semibold">Fallback Logic (Relaxed Criteria)</p>
        <p>
          If no snapshot meets the Primary Selection criteria, the system will
          automatically relax the requirements in a step-down process to find
          the most relevant available data.
        </p>
        <p>
          This relaxation prioritizes keeping the ΔP criteria for essential
          circuits while temporarily dropping the less critical ones (e.g.,
          first removing the requirement for Circuit 3, then Circuit 2). If
          still no match is found, the run time criteria is also dropped, and
          the circuit check sequence is repeated. This ensures you always see
          the best available data, even if the unit did not reach peak load
          during the period.
        </p>
      </div>
    </div>
  );
}

export function SnapshotTelemetryDisplay({ snapshotData }: IProps) {
  const { inspectedEquipmentId, vpmType } = useInspectedEquipmentStore();
  const equipmentQuery = useGetEquipmentByIdQuery(inspectedEquipmentId!, {
    enabled: !!inspectedEquipmentId,
  });

  const isChiller =
    equipmentQuery?.data?.profile?.data?.equipmentInfo?.kind === "Chiller";
  const noOfCircuits = isChiller
    ? equipmentQuery?.data?.profile?.systemProfile?.numberOfRefrigerantCircuits
    : equipmentQuery?.data?.profile?.systemProfile?.compressorCount;

  const circuits = [...Array(noOfCircuits).keys()].map((i) => i + 1);

  return (
    <div className="flex w-full flex-col gap-6 md:flex-row">
      <div className="w-full md:w-[320px]">
        {vpmType === VpmType.Cooling ? (
          <CoolingSnapshotSidebar
            snapshotData={snapshotData}
            circuits={circuits}
          />
        ) : (
          <HeatingSelectionCriteria snapshotData={snapshotData} />
        )}
      </div>
      <div className="flex-1">
        <SnapshotTelemetryDetails telemetry={snapshotData.telemetryData} />
      </div>
    </div>
  );
}
