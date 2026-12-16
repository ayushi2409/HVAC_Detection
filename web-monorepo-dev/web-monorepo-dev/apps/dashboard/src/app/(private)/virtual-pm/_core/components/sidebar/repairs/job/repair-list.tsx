"use client";

import { Button } from "@nclarity/ui";
import { useLayoutEffect, useRef } from "react";

import { useBuildOpsDepartments } from "../../../../hooks/use-buildops-departments";
import { useRepairMutations } from "../../../../hooks/use-repair-mutations";
import { useRepairs } from "../../../../hooks/use-repairs";
import { useInspectedEquipmentStore } from "../../../../store/inspected-equipment";
import { useSidebarState } from "../../../../store/use-sidebar-state";
import { useVpmSessionStore } from "../../../../store/vpm-session-store";
import { RepairsSkeleton } from "../shared/repairs-skeleton";
import { RepairListEmpty } from "./repair-list-empty";
import { RepairRow } from "./repair-row";

type EquipmentItem = {
  id: string;
  name: string;
};

type RepairListProps = {
  sessionId: string;
  equipment: EquipmentItem[];
};

export function RepairList({ sessionId, equipment }: RepairListProps) {
  const openCreateRepair = useSidebarState((s) => s.openCreateRepair);
  const openEditRepair = useSidebarState((s) => s.openEditRepair);
  const openRepairDetail = useSidebarState((s) => s.openRepairDetail);
  const listScrollTop = useSidebarState((s) => s.listScrollTop);
  const inspectedEquipmentId = useInspectedEquipmentStore(
    (s) => s.inspectedEquipmentId,
  );
  const hasSelectedSnapshot = useVpmSessionStore((state) =>
    state.selectedSnapshots.some((s) => s.equipmentId === inspectedEquipmentId),
  );

  const repairsQuery = useRepairs(sessionId);
  const departmentsQuery = useBuildOpsDepartments(sessionId);

  const { deleteRepair } = useRepairMutations(sessionId);

  const scrollRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (scrollRef.current && listScrollTop > 0) {
      scrollRef.current.scrollTop = listScrollTop;
    }
    // Only restore on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sessionId) {
    return <RepairListEmpty />;
  }

  if (repairsQuery.isInitialLoading) {
    return <RepairsSkeleton />;
  }

  if (repairsQuery.isError) {
    return (
      <div className="flex flex-col items-center gap-3 p-6 text-center">
        <p className="m-0 text-sm text-gray-600">Failed to load repairs.</p>
        <Button
          variant="outlined"
          size="small"
          onClick={() => repairsQuery.refetch()}
        >
          Retry
        </Button>
      </div>
    );
  }

  const repairs = repairsQuery.data ?? [];

  const currentEquipmentAlreadyHasRepair =
    Boolean(inspectedEquipmentId) &&
    repairs.some((r) => r.equipmentId === inspectedEquipmentId);

  const isCreateDisabled =
    !hasSelectedSnapshot || currentEquipmentAlreadyHasRepair;

  let createDisabledMessage: string | undefined;

  if (currentEquipmentAlreadyHasRepair) {
    createDisabledMessage = "A job already exists for this equipment";
  } else if (!hasSelectedSnapshot) {
    createDisabledMessage = "Select a snapshot to create a job";
  }

  if (repairs.length === 0) {
    return <RepairListEmpty />;
  }

  const departmentLabelById = new Map(
    (Array.isArray(departmentsQuery.data) ? departmentsQuery.data : []).map(
      (d) => [d.id, d.tagName],
    ),
  );
  const equipmentNameById = new Map(equipment.map((e) => [e.id, e.name]));

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex flex-col gap-2">
        <Button
          isFullWidth
          variant="outlined"
          size="small"
          disabled={isCreateDisabled}
          className={
            isCreateDisabled
              ? "rounded-lg border-dashed border-[#6A7895] text-[#A5AEC0] data-[disabled]:opacity-100"
              : "rounded-lg border-dashed"
          }
          onClick={openCreateRepair}
        >
          + Create Repair Job
        </Button>
        {isCreateDisabled && createDisabledMessage ? (
          <p className="m-0 text-center text-xs text-red-600">
            {createDisabledMessage}
          </p>
        ) : null}
      </div>

      <div ref={scrollRef} className="flex flex-col gap-2">
        {repairs.map((repair) => {
          const taskCount = repair.repairTasks.length;
          const departmentLabel =
            departmentLabelById.get(repair.buildOpsDepartmentId) ?? "—";
          const equipmentName =
            equipmentNameById.get(repair.equipmentId) ?? "—";

          return (
            <RepairRow
              key={repair.id}
              repair={repair}
              departmentLabel={departmentLabel}
              equipmentName={equipmentName}
              serviceAgreementId={repair.serviceAgreementId}
              taskCount={taskCount}
              disabled={deleteRepair.isLoading}
              onEdit={() => openEditRepair(repair.id)}
              onDelete={() => deleteRepair.mutate(repair.equipmentId)}
              onOpenDetail={() =>
                openRepairDetail(repair.id, scrollRef.current?.scrollTop ?? 0)
              }
            />
          );
        })}
      </div>
    </div>
  );
}
