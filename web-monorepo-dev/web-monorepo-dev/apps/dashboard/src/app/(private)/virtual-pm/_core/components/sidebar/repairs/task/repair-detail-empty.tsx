"use client";

import { useSidebarState } from "../../../../store/use-sidebar-state";
import { EmptyState } from "../shared/empty-state";

export function RepairDetailEmpty() {
  const openCreateTask = useSidebarState((s) => s.openCreateTask);

  return (
    <EmptyState
      message="No tasks created for this job"
      ctaLabel="+ Create Repair Task"
      onCta={openCreateTask}
    />
  );
}
