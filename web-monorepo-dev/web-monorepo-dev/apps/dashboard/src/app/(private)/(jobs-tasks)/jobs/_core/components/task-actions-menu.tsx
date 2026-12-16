"use client";

import { IconButton } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { EllipsisVerticalIcon } from "@heroicons/react/24/solid";

export type TaskActionsMenuProps = {
  onEditTask: () => void;
  onDeleteTask?: () => void;
  onRemoveFromJob?: () => void;
  container?: HTMLElement | null;
  readOnly?: boolean;
};

export function TaskActionsMenu({
  onEditTask,
  onDeleteTask,
  onRemoveFromJob,
  container,
  readOnly,
}: TaskActionsMenuProps) {
  if (readOnly) {
    return null;
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <IconButton
          aria-label="Task actions"
          variant="outlined"
          className="h-8 w-8 shrink-0 border-0 !p-1.5 shadow-none"
        >
          <EllipsisVerticalIcon className="h-5 w-5 text-gray-500" />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent container={container ?? undefined}>
        <DropdownMenuItem onClick={onEditTask}>Edit Task</DropdownMenuItem>
        {onRemoveFromJob ? (
          <DropdownMenuItem onClick={onRemoveFromJob}>
            Remove from Job
          </DropdownMenuItem>
        ) : null}
        {onDeleteTask ? (
          <DropdownMenuItem onClick={onDeleteTask}>
            Delete Task
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
