import { Badge } from "@nclarity/ui";
import { DateTime } from "luxon";
import type { ReactNode } from "react";

import type { TaskListItem } from "@/app/(private)/(jobs-tasks)/tasks/_core/types/task-list";
import { TASK_STATUS_BADGE } from "./task-details-header";

type TaskDetailsViewProps = {
  task: TaskListItem;
  jobNumber: string | null;
  departmentName: string | null;
};

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-0 border-b border-solid border-gray-100 py-2.5 pr-3 last:border-b-0">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-right text-xs font-medium text-gray-700">
        {value}
      </span>
    </div>
  );
}

export function TaskDetailsView({
  task,
  jobNumber,
  departmentName,
}: TaskDetailsViewProps) {
  const { label, color } = TASK_STATUS_BADGE[task.status];

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <h4 className="!mb-0 mt-4 px-4 text-sm font-semibold text-gray-700">
        Task Details
      </h4>
      <div className="flex flex-col px-4 py-1">
        <DetailRow
          label="Task ID"
          value={task.buildOpsTaskNumber ? `T-${task.buildOpsTaskNumber}` : "—"}
        />
        <DetailRow
          label="Status"
          value={<Badge color={color}>{label}</Badge>}
        />
        <DetailRow label="Job" value={jobNumber ?? "—"} />
        <DetailRow label="Department" value={departmentName ?? "—"} />
        <DetailRow
          label="Created"
          value={DateTime.fromISO(task.createdAt).toFormat("LLL d, yyyy")}
        />
      </div>
      <div className="border-0 border-t border-solid border-gray-200 px-4 py-3">
        <h4 className="!mb-0 text-sm font-semibold text-gray-900">
          Task Description
        </h4>
        <p className="mt-2 text-sm text-gray-700">
          {task.description || "No description provided."}
        </p>
      </div>
    </div>
  );
}
