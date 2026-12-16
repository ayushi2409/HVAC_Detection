"use client";

import { Button, IconButton } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { EllipsisVerticalIcon } from "@heroicons/react/24/solid";
import { useEffect } from "react";

import { useBuildOpsDepartments } from "../../../../hooks/use-buildops-departments";
import { useRepairDetail } from "../../../../hooks/use-repair-detail";
import { useRepairMutations } from "../../../../hooks/use-repair-mutations";
import { useRepairTaskMutations } from "../../../../hooks/use-repair-task-mutations";
import { useSidebarState } from "../../../../store/use-sidebar-state";
import { PanelHeader } from "../shared/panel-header";
import { RepairsSkeleton } from "../shared/repairs-skeleton";
import { RepairDetailEmpty } from "./repair-detail-empty";
import { TaskRow } from "./task-row";

type EquipmentItem = {
  id: string;
  name: string;
};

type RepairDetailProps = {
  sessionId: string;
  equipment: EquipmentItem[];
};

export function RepairDetail({ sessionId, equipment }: RepairDetailProps) {
  const selectedRepairId = useSidebarState((s) => s.selectedRepairId);
  const backToList = useSidebarState((s) => s.backToList);
  const openCreateTask = useSidebarState((s) => s.openCreateTask);
  const openEditTask = useSidebarState((s) => s.openEditTask);
  const openEditRepair = useSidebarState((s) => s.openEditRepair);

  const repairQuery = useRepairDetail(sessionId, selectedRepairId);
  const departmentsQuery = useBuildOpsDepartments(sessionId);
  const { deleteRepair } = useRepairMutations(sessionId);
  const { deleteTask } = useRepairTaskMutations(
    sessionId,
    selectedRepairId ?? "",
  );

  useEffect(() => {
    if (!selectedRepairId) {
      backToList();
    }
  }, [selectedRepairId, backToList]);

  if (!selectedRepairId) {
    return null;
  }

  if (repairQuery.isInitialLoading) {
    return <RepairsSkeleton />;
  }

  if (repairQuery.isError || !repairQuery.data) {
    return (
      <div className="flex flex-col items-center gap-3 p-6 text-center">
        <p className="m-0 text-sm text-gray-600">Failed to load repair.</p>
        <Button
          variant="outlined"
          size="small"
          onClick={() => repairQuery.refetch()}
        >
          Retry
        </Button>
      </div>
    );
  }

  const repair = repairQuery.data;
  const tasks = repair.repairTasks ?? [];

  const equipmentName =
    equipment.find((e) => e.id === repair.equipmentId)?.name ?? "";
  const headerTitle = equipmentName
    ? `${equipmentName}: ${repair.title}`
    : repair.title;

  const departments = departmentsQuery.data ?? [];
  const departmentName =
    departments.find((d) => d.id === repair.buildOpsDepartmentId)?.tagName ??
    repair.buildOpsDepartmentId;
  const headerSubtitle = `${departmentName} | ${repair.serviceAgreementId}`;

  const headerTrailing = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton
          variant="outlined"
          aria-label="Repair actions"
          className="h-7 w-7 border-0 p-0 shadow-none"
        >
          <EllipsisVerticalIcon className="h-5 w-5 text-gray-500" />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => openEditRepair(repair.id)}>
          Edit Repair
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-red-600 focus:text-red-700"
          onClick={() => deleteRepair.mutate(repair.equipmentId)}
        >
          Delete Repair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="flex flex-col">
      <PanelHeader
        title={headerTitle}
        subtitle={headerSubtitle}
        trailing={headerTrailing}
        onBack={backToList}
      />

      {tasks.length === 0 ? (
        <RepairDetailEmpty />
      ) : (
        <div className="flex flex-col gap-3 p-4">
          <Button
            isFullWidth
            variant="outlined"
            size="small"
            className="border-dashed"
            onClick={openCreateTask}
          >
            + Add Task to Repair Job
          </Button>

          <div className="flex flex-col gap-2">
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                disabled={deleteTask.isLoading}
                onEdit={() => openEditTask(task.id)}
                onDelete={() => deleteTask.mutate(task.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
