"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@nclarity/ui";
import type { ReactNode } from "react";

type RemoteActionsModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetLabel: string;
  children: ReactNode;
};

export function RemoteActionsModal({
  open,
  onOpenChange,
  targetLabel,
  children,
}: RemoteActionsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="my-4 max-w-screen-sm p-0">
        <DialogTitle className="-my-4 flex items-center justify-between bg-gray-50 p-4 text-lg font-bold text-black/80">
          <div className="py-4 leading-none">
            <h1 className="my-0 text-xl">Remote Actions</h1>
            <p className="my-0 text-sm font-light">
              Target: <span className="font-bold">{targetLabel}</span>
            </p>
          </div>
          <DialogClose />
        </DialogTitle>
        <DialogDescription className="min-h-fit">
          <div className="grid h-full place-items-center space-y-4">
            {children}
          </div>
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
}
