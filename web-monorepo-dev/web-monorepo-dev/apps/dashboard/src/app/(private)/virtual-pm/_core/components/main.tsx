"use client";

import { Equipment } from "@nclarityai/contracts";
import { useEffect } from "react";

import { VirtualPmEmptyState } from "@/app/(private)/virtual-pm/_core/components/empty-state";
import { useInspectedEquipmentStore } from "@/app/(private)/virtual-pm/_core/store/inspected-equipment";
import { resetExportList } from "@/app/(private)/virtual-pm/_core/store/use-export-list";
import { useVpmSessionStore } from "@/app/(private)/virtual-pm/_core/store/vpm-session-store";
import { SnapshotWrapper } from "./snapshot-wrapper";

export function VirtualPmMain(props: {
  equipment: Equipment[] | undefined;
  buildingId: string;
}) {
  const { equipment, buildingId } = props;

  const { inspectedEquipmentId } = useInspectedEquipmentStore();

  useEffect(() => {
    const { activeBuildingId, setActiveBuildingId, clearSession } =
      useVpmSessionStore.getState();

    if (activeBuildingId !== null && activeBuildingId !== buildingId) {
      useInspectedEquipmentStore.setState({
        snapshotsForExport: [],
        selectedSnapshot: -1,
      });
      resetExportList();
      clearSession();
    }

    setActiveBuildingId(buildingId);
  }, [buildingId]);

  useEffect(() => {
    return () => {
      useInspectedEquipmentStore.setState(() => ({
        inspectedEquipmentId: undefined,
        currentInspectedIndex: 0,
        snapShotPeriod: "DAILY",
      }));
    };
  }, []);

  if (!equipment) return <VirtualPmEmptyState variant="withoutEquipment" />;

  if (!inspectedEquipmentId) {
    return <VirtualPmEmptyState variant="noBuildingSelected" />;
  }

  return (
    <div className="flex flex-row items-stretch gap-4">
      <div className="min-w-0 flex-1">
        <SnapshotWrapper />
      </div>
    </div>
  );
}
