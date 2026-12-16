import { Button, TextButton } from "@nclarity/ui";

import type { TaskListItem } from "@/app/(private)/(jobs-tasks)/tasks/_core/types/task-list";
import type { JobListItem } from "../types/job-list";
import { getEquipmentName } from "../utils/equipment";
import { ImportTasksList } from "./import-tasks-list";

type ImportTasksPanelProps = {
  job: JobListItem;
  tasks: TaskListItem[];
  isLoadingTasks: boolean;
  selectedTaskIds: Set<string>;
  isImportPending: boolean;
  onToggleTask: (taskId: string) => void;
  onCancel: () => void;
  onImport: () => void;
};

export function ImportTasksPanel({
  job,
  tasks,
  isLoadingTasks,
  selectedTaskIds,
  isImportPending,
  onToggleTask,
  onCancel,
  onImport,
}: ImportTasksPanelProps) {
  const selectedTaskCount = selectedTaskIds.size;
  const importTasksLabel =
    selectedTaskCount === 0
      ? "Import Tasks"
      : `Import ${selectedTaskCount} ${
          selectedTaskCount === 1 ? "Task" : "Tasks"
        }`;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-col px-4 pt-2">
        <div className="text-md font-semibold text-gray-700">Import Tasks</div>
        <div className="pt-1 text-xs text-gray-500">
          Showing tasks for{" "}
          <span className="font-medium">{getEquipmentName(job.equipment)}</span>{" "}
          from <span className="font-medium">{job.building.name}</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <ImportTasksList
          tasks={tasks}
          isLoading={isLoadingTasks}
          selectedIds={selectedTaskIds}
          onToggle={onToggleTask}
        />
      </div>
      <div className="flex items-center justify-end gap-2 border-0 border-t border-solid border-gray-200 px-4 py-3">
        <TextButton type="button" onClick={onCancel}>
          Cancel
        </TextButton>
        <Button
          type="button"
          disabled={selectedTaskIds.size === 0 || isImportPending}
          onClick={onImport}
        >
          {importTasksLabel}
        </Button>
      </div>
    </div>
  );
}
