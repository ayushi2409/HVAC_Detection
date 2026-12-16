import { Badge } from "@nclarity/ui";

import type { TaskListItem } from "@/app/(private)/(jobs-tasks)/tasks/_core/types/task-list";

export const TASK_STATUS_BADGE: Record<
  TaskListItem["status"],
  { label: string; color?: "orange" | "blue" | "sky" | "red" | "green" }
> = {
  IN_DRAFT: { label: "In-Draft", color: "orange" },
  PUBLISHED: { label: "Published", color: "green" },
  FAILED: { label: "Failed", color: "red" },
};

export function TaskDetailsHeader({ task }: { task: TaskListItem }) {
  const { label, color } = TASK_STATUS_BADGE[task.status];

  return (
    <div className="flex flex-col gap-2 border-0 border-b border-solid border-gray-200 bg-white px-4 pb-3">
      <div className="flex items-center gap-2">
        <Badge color={color}>{label}</Badge>
        {task.job ? (
          <span className="text-xs text-gray-500">{task.job.title}</span>
        ) : null}
      </div>
    </div>
  );
}
