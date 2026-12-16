"use client";

import {
  Appear,
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  TextButton,
} from "@nclarity/ui";
import { useState } from "react";

export function MarkReviewedConfirmModal({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => boolean | void | Promise<boolean | void>;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleConfirm() {
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await Promise.resolve(onConfirm());

      if (result !== false) {
        onOpenChange(false);
      }
    } catch {
      // Keep dialog open; caller should surface errors (e.g. toast).
    } finally {
      setIsSubmitting(false);
    }
  }

  function close() {
    if (!isSubmitting) {
      onOpenChange(false);
    }
  }

  return (
    <Dialog
      modal
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && isSubmitting) {
          return;
        }
        onOpenChange(nextOpen);
      }}
    >
      <Appear open={open}>
        <DialogContent className="w-full max-w-md p-0">
          <DialogHeader className="rounded-t-lg border-b border-solid border-neutral-200 bg-white px-5 py-4">
            <DialogTitle className="m-0 text-base font-semibold text-black/90">
              Mark as reviewed?
            </DialogTitle>
          </DialogHeader>

          <div className="px-5 py-4">
            <p className="m-0 text-sm text-black/70">
              Are you sure you want to mark this insight as reviewed? You can
              still resolve or take other actions afterward.
            </p>

            <div className="mt-5 flex items-center justify-end gap-3">
              <TextButton type="button" disabled={isSubmitting} onClick={close}>
                Cancel
              </TextButton>
              <Button
                type="button"
                variant="filled"
                size="medium"
                isLoading={isSubmitting}
                disabled={isSubmitting}
                onClick={() => void handleConfirm()}
              >
                Confirm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Appear>
    </Dialog>
  );
}
