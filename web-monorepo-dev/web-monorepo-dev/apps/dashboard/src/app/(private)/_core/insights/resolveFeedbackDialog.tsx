"use client";

import {
  Button,
  Dialog,
  DialogContentPrimitive,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  TextButton,
  Textarea,
} from "@nclarity/ui";
import { useEffect, useState } from "react";

export function ResolveFeedbackDialog({
  open,
  isSubmitting,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (feedback: string) => void;
}) {
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!open) {
      setFeedback("");
    }
  }, [open]);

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
      <DialogPortal>
        <DialogOverlay className="z-[55] bg-black bg-opacity-50" />
        <DialogContentPrimitive className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 fixed inset-0 z-[56] m-auto max-h-min w-full max-w-md overflow-y-auto rounded-md bg-white p-0 duration-200">
          <div className="rounded-t-lg border-b border-solid border-neutral-200 bg-white px-5 py-4">
            <DialogTitle className="m-0 text-base font-semibold text-black/90">
              Resolve Insight
            </DialogTitle>
          </div>

          <div className="space-y-4 px-5 py-4">
            <Textarea
              isFullWidth
              label="Feedback (Optional)"
              margin="dense"
              rows={4}
              placeholder="Write your feedback…"
              value={feedback}
              disabled={isSubmitting}
              onChange={(e) => setFeedback(e.target.value)}
            />

            <div className="mt-5 flex items-center justify-end gap-3">
              <TextButton
                type="button"
                disabled={isSubmitting}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </TextButton>
              <Button
                type="button"
                variant="filled"
                size="medium"
                isLoading={isSubmitting}
                disabled={isSubmitting}
                onClick={() => onSubmit(feedback.trim())}
              >
                Submit
              </Button>
            </div>
          </div>
        </DialogContentPrimitive>
      </DialogPortal>
    </Dialog>
  );
}
