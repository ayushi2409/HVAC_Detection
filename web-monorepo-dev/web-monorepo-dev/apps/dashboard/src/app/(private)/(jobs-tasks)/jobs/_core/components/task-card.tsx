import { Button } from "@nclarity/ui";
import { ClipboardDocumentIcon } from "@nclarity/ui/icons";
import { Fragment } from "react";

import type { TaskListItem } from "@/app/(private)/(jobs-tasks)/tasks/_core/types/task-list";
import { getEquipmentName } from "../utils/equipment";
import { TaskActionsMenu } from "./task-actions-menu";

type TaskCardProps = {
  task: TaskListItem;
  onTaskClick?: (task: TaskListItem) => void;
  menuContainer?: HTMLElement | null;
  readOnly?: boolean;
  onEdit: () => void;
  onRemove: () => void;
  onDelete: () => void;
};

export function TaskCard({
  task,
  onTaskClick,
  menuContainer,
  readOnly,
  onEdit,
  onRemove,
  onDelete,
}: TaskCardProps) {
  const taskSummary = (
    <Fragment>
      <div className="flex shrink-0 items-start pt-2">
        <ClipboardDocumentIcon className="h-6 w-6 text-gray-500" />
      </div>
      <div className="flex flex-1 flex-col gap-0.5">
        <span className="text-sm font-medium text-gray-700">{task.title}</span>
        <span className="text-xs text-gray-500">
          {task.building?.name ?? "-"} | {getEquipmentName(task.equipment)}
          {task.status !== "IN_DRAFT" ? ` | ${task.status}` : null}
        </span>
      </div>
    </Fragment>
  );

  return (
    <div className="flex gap-3 rounded-lg border border-gray-200 bg-white p-2 shadow-md">
      {onTaskClick ? (
        <Button
          className="m-0 flex flex-1 items-start justify-start gap-3 rounded-none border-0 bg-transparent p-0 text-left font-normal text-inherit shadow-none outline-none hover:bg-transparent focus:outline-none data-[hover]:bg-transparent data-[focus]:outline-none"
          onClick={() => onTaskClick(task)}
        >
          {taskSummary}
        </Button>
      ) : (
        taskSummary
      )}
      <TaskActionsMenu
        container={menuContainer}
        readOnly={readOnly}
        onEditTask={onEdit}
        onRemoveFromJob={onRemove}
        onDeleteTask={onDelete}
      />
    </div>
  );
}
