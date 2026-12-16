"use client";

import { Button, Dialog, DialogClose, DialogContent } from "@nclarity/ui";
import { ExclamationTriangleIcon, XMarkIcon } from "@heroicons/react/24/solid";

type DiscardSessionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
};

export function PublishModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: DiscardSessionModalProps) {
  const handleClose = () => {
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
      <DialogContent className="h-fit min-w-[516px] select-none overflow-hidden rounded-3xl border border-solid shadow-md">
        <div className="relative flex flex-col items-center px-4 pb-6 pt-12">
          <DialogClose className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600">
            <XMarkIcon className="h-5 w-5" />
          </DialogClose>
          <div className="my-4 text-[#FAD271]">
            <ExclamationTriangleIcon className="h-20 w-20" />
          </div>
          <div className="flex flex-col items-center gap-2">
            <h2 className="m-0 p-0 text-center text-[20px] font-medium leading-none tracking-[-0.4px]">
              This action can not be undone!
            </h2>
            <p className="m-0 p-0 text-center text-[16px] font-normal leading-[1.4]">
              Publishing to BuildOps is not reversible.
            </p>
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
              disabled={isLoading}
              onClick={() => {
                onConfirm();
              }}
            >
              Publish
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
