"use client";

import { SheetPanel } from "@nclarity/ui";

import type { LockedTaskEquipment } from "../types/create-task";
import { CreateTaskForm } from "./create-task-form";

export type EditTaskSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskId: string;
  title: string;
  description?: string;
  equipment: LockedTaskEquipment;
  jobId?: string;
  jobTitle?: string;
  onJobReady?: (jobId: string, equipmentId: string) => void | Promise<void>;
};

export function EditTaskSheet({
  open,
  onOpenChange,
  taskId,
  title,
  description,
  equipment,
  jobId,
  jobTitle,
  onJobReady,
}: EditTaskSheetProps) {
  return (
    <SheetPanel open={open} title="Edit Task" onOpenChange={onOpenChange}>
      <CreateTaskForm
        mode="locked"
        origin="MANUAL"
        taskId={taskId}
        title={title}
        description={description}
        equipment={equipment}
        jobId={jobId}
        jobTitle={jobTitle}
        onClose={() => onOpenChange(false)}
        onJobReady={onJobReady}
      />
    </SheetPanel>
  );
}
