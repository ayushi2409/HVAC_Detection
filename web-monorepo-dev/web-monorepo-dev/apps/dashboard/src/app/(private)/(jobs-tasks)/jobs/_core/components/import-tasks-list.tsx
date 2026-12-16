import { Checkbox } from "@nclarity/ui";
import {
  ClipboardDocumentIcon,
  SleepingClipboardIcon,
} from "@nclarity/ui/icons";

import type { TaskListItem } from "@/app/(private)/(jobs-tasks)/tasks/_core/types/task-list";
import { getEquipmentName } from "../utils/equipment";

type ImportTasksListProps = {
  tasks: TaskListItem[];
  isLoading: boolean;
  selectedIds: Set<string>;
  onToggle: (taskId: string) => void;
};

export function ImportTasksList({
  tasks,
  isLoading,
  selectedIds,
  onToggle,
}: ImportTasksListProps) {
  if (isLoading) {
    return <p className="p-4 text-sm text-gray-500">Loading tasks…</p>;
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-20 text-center">
        <SleepingClipboardIcon className="h-20 w-20" />
        <p className="text-sm text-gray-500">
          No unassigned tasks for this equipment.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 p-4">
      {tasks.map((task) => (
        <div
          key={task.id}
          className="flex gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-md"
        >
          <div className="flex shrink-0 items-start pt-2">
            <ClipboardDocumentIcon className="h-6 w-6 text-gray-500" />
          </div>
          <div className="flex flex-1 flex-col gap-0.5">
            <span className="text-sm font-medium text-gray-700">
              {task.title}
            </span>
            <span className="text-xs text-gray-500">
              {task.building?.name ?? "-"} | {getEquipmentName(task.equipment)}
            </span>
          </div>
          <div className="flex shrink-0 items-center">
            <Checkbox
              className="rounded-none"
              checked={selectedIds.has(task.id)}
              onCheckedChange={() => onToggle(task.id)}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
