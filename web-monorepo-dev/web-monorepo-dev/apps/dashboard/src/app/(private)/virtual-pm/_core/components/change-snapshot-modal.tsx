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
import { useState } from "react";

type ChangeSnapshotModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
};

export function ChangeSnapshotModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: ChangeSnapshotModalProps) {
  const [isConfirmed, setIsConfirmed] = useState(false);

  const handleClose = () => {
    setIsConfirmed(false);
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
      <DialogContent className="h-fit w-full max-w-[516px] select-none overflow-hidden rounded-[16px] border border-solid border-[#f1f5f9] bg-white shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)]">
        <div className="relative flex flex-col items-center px-4 pb-6 pt-12">
          <DialogClose className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600">
            <XMarkIcon className="h-5 w-5" />
          </DialogClose>

          <div className="mb-4 text-[#b32119]">
            <ExclamationTriangleIcon className="h-20 w-20" />
          </div>

          <div className="flex flex-col items-center gap-2">
            <h2 className="text-center text-[20px] font-medium leading-none tracking-[-0.4px] text-black">
              Are you sure you want to change snapshot?
            </h2>

            <p className="max-w-[480px] text-center text-[16px] leading-[1.4] text-[#0f1115]">
              This will result in all your flags being lost and the job created
              with this flag will be removed.
            </p>

            <p className="max-w-[480px] text-center text-[16px] leading-[1.4] text-[#0f1115]">
              Check the box below to continue
            </p>
          </div>

          <div className="mt-4 flex h-6 items-center justify-center">
            <CheckboxField
              label="Confirm Change"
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
              className="h-10 w-auto border-none bg-transparent text-[14px] font-medium text-[#2a303c] shadow-none hover:bg-gray-50"
              onClick={handleClose}
            >
              Discard Change
            </Button>

            <Button
              isLoading={isLoading}
              disabled={!isConfirmed || isLoading}
              className={cn(
                "h-10 w-auto rounded-[8px] text-[14px] font-medium text-white transition-colors",
                isConfirmed
                  ? "bg-[#b32119] hover:bg-[#9a1a13]"
                  : "cursor-not-allowed border-none bg-gray-200 text-gray-400",
              )}
              onClick={() => {
                onConfirm();
                setIsConfirmed(false);
              }}
            >
              Change Snapshot
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
