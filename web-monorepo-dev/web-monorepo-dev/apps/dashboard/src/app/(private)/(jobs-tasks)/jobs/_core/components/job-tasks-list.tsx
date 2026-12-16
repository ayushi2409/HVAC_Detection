import { SleepingClipboardIcon } from "@nclarity/ui/icons";
import { useState } from "react";

import { EditTaskSheet } from "@/app/(private)/(jobs-tasks)/tasks/_core/components/edit-task-sheet";
import { TaskConfirmModal } from "@/app/(private)/(jobs-tasks)/tasks/_core/components/task-confirm-modal";
import { useDeleteTasks } from "@/app/(private)/(jobs-tasks)/tasks/_core/hooks/use-delete-tasks";
import { useRemoveTaskFromJob } from "@/app/(private)/(jobs-tasks)/tasks/_core/hooks/use-remove-task-from-job";
import type { TaskListItem } from "@/app/(private)/(jobs-tasks)/tasks/_core/types/task-list";
import { getEquipmentName } from "../utils/equipment";
import { TaskCard } from "./task-card";

type JobTasksListProps = {
  tasks: TaskListItem[];
  isLoading: boolean;
  menuContainer?: HTMLElement | null;
  readOnly?: boolean;
  onTaskClick?: (task: TaskListItem) => void;
};

export function JobTasksList({
  tasks,
  isLoading,
  menuContainer,
  readOnly,
  onTaskClick,
}: JobTasksListProps) {
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const editingTask = tasks.find((task) => task.id === editingTaskId) ?? null;
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const deletingTask = tasks.find((task) => task.id === deletingTaskId) ?? null;
  const deleteTasksMutation = useDeleteTasks();
  const [removingTaskId, setRemovingTaskId] = useState<string | null>(null);
  const removingTask = tasks.find((task) => task.id === removingTaskId) ?? null;
  const removeTaskFromJobMutation = useRemoveTaskFromJob();

  if (isLoading) {
    return <p className="p-4 text-sm text-gray-500">Loading tasks…</p>;
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center">
        <SleepingClipboardIcon className="h-20 w-20" />
        <p className="text-sm text-gray-500">No tasks created for this job.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 p-4">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          menuContainer={menuContainer}
          readOnly={readOnly}
          onTaskClick={onTaskClick}
          onEdit={() => setEditingTaskId(task.id)}
          onRemove={() => setRemovingTaskId(task.id)}
          onDelete={() => setDeletingTaskId(task.id)}
        />
      ))}
      {editingTask ? (
        <EditTaskSheet
          open={!!editingTaskId}
          taskId={editingTask.id}
          title={editingTask.title}
          description={editingTask.description ?? undefined}
          jobId={editingTask.job?.id}
          jobTitle={editingTask.job?.title}
          equipment={{
            buildingId: editingTask.building.id,
            buildingName: editingTask.building.name,
            equipmentId: editingTask.equipment.id,
            equipmentName: getEquipmentName(editingTask.equipment),
          }}
          onOpenChange={(open) => !open && setEditingTaskId(null)}
        />
      ) : null}
      <TaskConfirmModal
        variant="delete"
        isOpen={!!deletingTaskId}
        isLoading={deleteTasksMutation.isLoading}
        taskCount={deletingTask ? 1 : 0}
        onClose={() => setDeletingTaskId(null)}
        onConfirm={() => {
          if (!deletingTask) return;

          deleteTasksMutation.mutate([deletingTask], {
            onSuccess: () => setDeletingTaskId(null),
          });
        }}
      />
      <TaskConfirmModal
        variant="remove"
        isOpen={!!removingTaskId}
        isLoading={removeTaskFromJobMutation.isLoading}
        taskCount={removingTask ? 1 : 0}
        onClose={() => setRemovingTaskId(null)}
        onConfirm={() => {
          if (!removingTask) return;

          removeTaskFromJobMutation.mutate(removingTask, {
            onSuccess: () => setRemovingTaskId(null),
          });
        }}
      />
    </div>
  );
}
