"use client";

import { DialogProps } from "@radix-ui/react-dialog";

import { Button } from "../button/component";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./components";

type Props = DialogProps & {
  title?: string;
  confirmLabel?: string;
  onConfirm: () => void;
};

export function ConfirmModal(props: Props) {
  const {
    open: isOpen,
    onOpenChange,
    modal,
    title,
    confirmLabel = "Yes",
    children,
    onConfirm,
    ...otherProps
  } = props;

  return (
    <Dialog modal open={isOpen} onOpenChange={onOpenChange} {...otherProps}>
      <DialogContent className="flex w-full flex-col">
        <DialogHeader className="flex justify-between">
          <DialogTitle className="m-0 text-xl">
            {title ?? "Confirm action"}
          </DialogTitle>
        </DialogHeader>
        <DialogDescription className="max-h-[600px] overflow-y-auto">
          <div className="-m-6 px-4 py-4">{children}</div>
        </DialogDescription>
        <DialogFooter className="flex justify-center border-x-0 border-b-0 border-t border-solid border-gray-100 py-4 sm:justify-center">
          <DialogClose variant="text">Cancel</DialogClose>
          <Button color="default" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
