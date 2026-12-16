"use client";

import { Button } from "@nclarity/ui/button/component";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@nclarity/ui/modal/components";

export function PendingSnapshotsModal({
  isOpen,
  onCancelProp,
}: {
  isOpen: boolean;
  onCancelProp: () => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancelProp()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Pending Snapshots
          </DialogTitle>
        </DialogHeader>
        <DialogDescription className="px-6 py-2">
          <p className="text-gray-700">
            Please remove all snapshots before changing the building or export
            the current list.
          </p>
        </DialogDescription>
        <DialogFooter className="flex justify-end space-x-3 border-t border-gray-200 bg-gray-100 px-6 py-4">
          <Button variant="filled" className="px-4 py-2" onClick={onCancelProp}>
            OK
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
