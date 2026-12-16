"use client";

import { useInspectedEquipmentStore } from "../../../../store/inspected-equipment";
import { useSidebarState } from "../../../../store/use-sidebar-state";
import { useVpmSessionStore } from "../../../../store/vpm-session-store";
import { EmptyState } from "../shared/empty-state";

export function RepairListEmpty() {
  const openCreateRepair = useSidebarState((s) => s.openCreateRepair);
  const inspectedEquipmentId = useInspectedEquipmentStore(
    (s) => s.inspectedEquipmentId,
  );
  const hasSelectedSnapshot = useVpmSessionStore((state) =>
    state.selectedSnapshots.some((s) => s.equipmentId === inspectedEquipmentId),
  );

  return (
    <EmptyState
      message="No Repairs Created"
      ctaLabel="+ Create Repair Job"
      disabled={!hasSelectedSnapshot}
      disabledMessage="Select a snapshot to create a job"
      onCta={openCreateRepair}
    />
  );
}
