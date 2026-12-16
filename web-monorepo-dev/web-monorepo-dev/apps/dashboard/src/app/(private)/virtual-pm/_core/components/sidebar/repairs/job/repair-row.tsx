"use client";

import { IconButton } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import {
  EllipsisVerticalIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/solid";
import { KeyboardEvent, MouseEvent } from "react";

import type { VpmRepair } from "../../../../types/vpm-session";

type RepairRowProps = {
  repair: VpmRepair;
  departmentLabel: string;
  equipmentName: string;
  serviceAgreementId: string;
  taskCount: number;
  onOpenDetail: () => void;
  onEdit: () => void;
  onDelete: () => void;
  disabled?: boolean;
};

export function RepairRow({
  repair,
  departmentLabel,
  equipmentName,
  serviceAgreementId,
  taskCount,
  onOpenDetail,
  onEdit,
  onDelete,
  disabled,
}: RepairRowProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpenDetail();
    }
  };

  const stopRowActivation = (e: MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      className="flex w-full items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 text-left transition-colors hover:bg-gray-50 aria-disabled:cursor-default aria-disabled:opacity-60"
      onClick={disabled ? undefined : onOpenDetail}
      onKeyDown={handleKeyDown}
    >
      <WrenchScrewdriverIcon className="h-5 w-5 shrink-0 text-gray-700" />
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-sm font-semibold text-gray-900">
          {equipmentName}: {repair.title}
        </p>
        <p className="m-0 truncate text-xs text-gray-500">{departmentLabel}</p>
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <span className="min-w-0 truncate">{serviceAgreementId || "—"}</span>
          <span className="shrink-0">
            | {taskCount}{" "}
            {taskCount === 1 || taskCount === 0 ? "Task" : "Tasks"}
          </span>
        </div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton
            variant="outlined"
            aria-label="Repair actions"
            className="h-7 w-7 border-0 p-0 shadow-none"
            onClick={stopRowActivation}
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
