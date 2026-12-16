"use client";

import { IconButton } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import {
  DocumentTextIcon,
  EllipsisVerticalIcon,
} from "@heroicons/react/24/outline";
import { FlagIcon } from "@heroicons/react/24/solid";

import type { VpmRepairTask } from "../../../../types/vpm-session";

type TaskRowProps = {
  task: VpmRepairTask;
  onEdit: () => void;
  onDelete: () => void;
  disabled?: boolean;
};

export function TaskRow({ task, onEdit, onDelete, disabled }: TaskRowProps) {
  const flagCount = task.flaggedValues?.length ?? 0;
  const description = task.description ?? "";

  // TODO: wire task row click when task-detail Figma lands.
  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3">
      <DocumentTextIcon className="h-5 w-5 shrink-0 text-gray-700" />
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-sm font-normal text-gray-900">
          {task.title}
        </p>
        <div className="flex min-w-0 items-center gap-1.5">
          {flagCount > 0 ? (
            <span className="flex shrink-0 items-center gap-1 text-xs text-gray-700">
              <FlagIcon className="h-3.5 w-3.5 text-red-500" />
              {flagCount}
            </span>
          ) : null}
          {description ? (
            <p className="m-0 truncate text-xs text-gray-500">{description}</p>
          ) : null}
        </div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton
            variant="outlined"
            aria-label="Task actions"
            className="h-7 w-7 border-0 p-0 shadow-none"
            disabled={disabled}
          >
            <EllipsisVerticalIcon className="h-5 w-5 text-gray-500" />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onEdit}>Edit</DropdownMenuItem>
          <DropdownMenuItem
            className="text-red-600 focus:text-red-700"
            onClick={onDelete}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
