"use client";

import { Button, Dialog, DialogContent, DialogFooter } from "@nclarity/ui";

type DiscardChangesDialogProps = {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

/**
 * Confirmation shown when the user tries to switch equipment while a repair
 * (job or task) form has unsaved changes. Purely presentational — the parent
 * owns the open/cancel/confirm state.
 */
export function DiscardChangesDialog({
  open,
  onCancel,
  onConfirm,
}: DiscardChangesDialogProps) {
  return (
    <Dialog
      modal
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <DialogContent className="rounded-lg bg-white p-8 sm:min-w-[500px]">
        <div>
          <h4 className="m-0 mb-4 text-2xl font-semibold">
            Discard unsaved changes?
          </h4>
          <p className="m-0 mb-4 text-base">
            Switching equipment will discard your unsaved changes. Continue?
          </p>
        </div>
        <DialogFooter className="mt-6 flex justify-end gap-2">
          <Button variant="outlined" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>Discard and switch</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
