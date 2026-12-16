"use client";

import {
  Button,
  CheckboxField,
  Dialog,
  DialogClose,
  DialogContent,
} from "@nclarity/ui";
import { cn } from "@nclarity/ui/utils";
import { ExclamationTriangleIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { useEffect, useState } from "react";

type TaskConfirmModalVariant = "delete" | "remove" | "publish";

type TaskConfirmModalProps = {
  variant: TaskConfirmModalVariant;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  taskCount?: number;
};

const MODAL_CONTENT = {
  delete: {
    checkboxLabel: "Confirm Delete",
    confirmLabel: "Delete",
    tone: "destructive",
  },
  remove: {
    checkboxLabel: "Confirm Remove",
    confirmLabel: "Remove",
    tone: "destructive",
  },
  publish: {
    checkboxLabel: "Confirm Publish",
    confirmLabel: "Publish",
    tone: "warning",
  },
} satisfies Record<
  TaskConfirmModalVariant,
  {
    checkboxLabel: string;
    confirmLabel: string;
    tone: "destructive" | "warning";
  }
>;

export function TaskConfirmModal({
  variant,
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  taskCount,
}: TaskConfirmModalProps) {
  const [isConfirmed, setIsConfirmed] = useState(false);

  useEffect(() => {
    if (isOpen) setIsConfirmed(false);
  }, [isOpen]);

  const handleClose = () => {
    setIsConfirmed(false);
    onClose();
  };

  let title = "Remove this task from the Job?";
  let description =
    "Are you sure you want to remove this task from the Job? This action cannot be undone.";

  if (variant === "delete") {
    title = taskCount === 1 ? "Delete this task?" : "Delete these tasks?";
    description =
      taskCount === 1
        ? "Are you sure you want to delete the selected task? This action cannot be undone."
        : `Are you sure you want to delete the selected ${taskCount} tasks? This action cannot be undone.`;
  } else if (variant === "publish") {
    title = "This action can not be undone!";
    description = "Publishing this job to BuildOps is not reversible.";
  }

  const { checkboxLabel, confirmLabel, tone } = MODAL_CONTENT[variant];
  const isDestructive = tone === "destructive";

  return (
    <Dialog
      modal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent asChild>
        <div className="h-fit w-full max-w-[516px] select-none overflow-hidden rounded-[16px] border border-solid border-[#f1f5f9] bg-white shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)]">
          <div className="relative flex flex-col items-center gap-4 px-4 pb-6 pt-12">
            <DialogClose className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600">
              <XMarkIcon className="h-5 w-5" />
            </DialogClose>

            <div
              className={cn(
                "m-0",
                isDestructive ? "text-[#b32119]" : "text-amber-300",
              )}
            >
              <ExclamationTriangleIcon className="h-20 w-20" />
            </div>

            <div className="flex flex-col items-center gap-4">
              <h2 className="m-0 text-center text-[20px] font-medium leading-none tracking-[-0.4px] text-black">
                {title}
              </h2>

              <p className="m-0 max-w-[480px] text-center text-[16px] leading-[1.4] text-[#0f1115] ">
                {description}
              </p>

              <p className="m-0 max-w-[480px] text-center text-[16px] leading-[1.4] text-[#0f1115]">
                Check the box below to continue
              </p>
            </div>

            <div className="mt-2 flex h-6 items-center justify-center">
              <CheckboxField
                label={checkboxLabel}
                checked={isConfirmed}
                className="text-[16px] font-normal text-[#0f1115]"
                onCheckedChange={(checked) => setIsConfirmed(!!checked)}
              />
            </div>
          </div>
          <div className="flex h-[72px] items-center justify-end border-0 border-t border-solid border-[#e1e4ea] bg-white px-4 py-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outlined"
                className="h-10 w-[75px] border-none bg-transparent text-[14px] font-medium text-[#2a303c] shadow-none hover:bg-gray-50"
                onClick={handleClose}
              >
                Cancel
              </Button>

              <Button
                isLoading={isLoading}
                disabled={!isConfirmed || isLoading || taskCount === 0}
                className={cn(
                  "h-10 w-auto rounded-[8px] text-[14px] font-medium text-white transition-colors",
                  isConfirmed
                    ? "bg-[#b32119] data-[hover]:bg-[#b32119] data-[hover]:brightness-90"
                    : "cursor-not-allowed border-none bg-gray-200 text-gray-400",
                )}
                onClick={onConfirm}
              >
                {confirmLabel}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
