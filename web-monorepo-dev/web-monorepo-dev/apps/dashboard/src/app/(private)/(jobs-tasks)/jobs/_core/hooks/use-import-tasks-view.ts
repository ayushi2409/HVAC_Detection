"use client";

import { useEffect, useState } from "react";

import { useImportTasks } from "@/app/(private)/(jobs-tasks)/tasks/_core/hooks/use-import-tasks";
import { useGetUnassignedTasksByEquipmentQuery } from "@/core/queries/tasks.queries";
import type { JobListItem } from "../types/job-list";

export function useImportTasksView(job: JobListItem | null) {
  const [isImporting, setIsImporting] = useState(false);
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(
    new Set(),
  );

  useEffect(() => {
    setIsImporting(false);
    setSelectedTaskIds(new Set());
  }, [job?.id]);

  const unassignedTasksQuery = useGetUnassignedTasksByEquipmentQuery(
    job?.equipment?.id ?? "",
    { enabled: !!job && isImporting },
  );
  const { mutate: importTasks, isLoading: isImportPending } = useImportTasks();

  const openImportView = () => setIsImporting(true);

  const closeImportView = () => {
    setIsImporting(false);
    setSelectedTaskIds(new Set());
  };

  const toggleTaskSelection = (taskId: string) => {
    setSelectedTaskIds((current) => {
      const next = new Set(current);

      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }

      return next;
    });
  };

  const handleImport = () => {
    if (!job?.equipment) return;

    importTasks(
      {
        jobId: job.id,
        taskIds: [...selectedTaskIds],
        equipmentId: job.equipment.id,
      },
      { onSuccess: closeImportView },
    );
  };

  return {
    isImporting,
    openImportView,
    closeImportView,
    tasks: unassignedTasksQuery.data?.data ?? [],
    isLoadingTasks: unassignedTasksQuery.isLoading,
    selectedTaskIds,
    toggleTaskSelection,
    handleImport,
    isImportPending,
  };
}
