"use client";

import {
  Button,
  CheckboxField,
  Dialog,
  DialogClose,
  DialogContent,
} from "@nclarity/ui";
import { ExclamationTriangleIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { useState } from "react";

type DeleteJobModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (deleteAssignedTasks: boolean) => void;
  isLoading?: boolean;
  taskCount: number;
};

export function DeleteJobModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  taskCount,
}: DeleteJobModalProps) {
  const [deleteAssignedTasks, setDeleteAssignedTasks] = useState(false);

  const handleClose = () => {
    setDeleteAssignedTasks(false);
    onClose();
  };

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

            <div className="m-0 text-[#b32119]">
              <ExclamationTriangleIcon className="h-20 w-20" />
            </div>

            <div className="flex flex-col items-center gap-4">
              <h2 className="m-0 text-center text-[20px] font-medium leading-none tracking-[-0.4px] text-black">
                Delete this job?
              </h2>

              <p className="m-0 max-w-[480px] text-center text-[16px] leading-[1.4] text-[#0f1115]">
                Are you sure you want to delete this job? This action cannot be
                undone.
              </p>
            </div>

            {taskCount > 0 ? (
              <div className="w-full rounded-[12px] border border-solid border-[#fde68a] bg-[#fffbeb] p-4">
                <CheckboxField
                  checked={deleteAssignedTasks}
                  className="items-start space-x-3 text-left text-[14px] font-normal leading-[1.4] text-[#7c5b12] [&>button]:mt-0.5"
                  label={
                    taskCount === 1
                      ? "Do you want to delete the task assigned to this job as well? If left unchecked, it will be unassigned and kept."
                      : "Do you want to delete the tasks assigned to this job as well? If left unchecked, they will be unassigned and kept."
                  }
                  onCheckedChange={(checked) =>
                    setDeleteAssignedTasks(!!checked)
                  }
                />
              </div>
            ) : null}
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
                disabled={isLoading}
                className="h-10 w-auto rounded-[8px] bg-[#b32119] text-[14px] font-medium text-white transition-colors data-[hover]:bg-[#b32119] data-[hover]:brightness-90"
                onClick={() => {
                  onConfirm(deleteAssignedTasks);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
