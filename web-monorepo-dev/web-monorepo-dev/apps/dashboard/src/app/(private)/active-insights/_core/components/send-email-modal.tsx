"use client";

import {
  Appear,
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  TextButton,
  TextField,
  toast,
} from "@nclarity/ui";
import { useEffect, useState } from "react";

import { AiFaultService } from "../service";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function SendEmailModal({
  open,
  onOpenChange,
  faultId,
  detectedAt,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  faultId: number;
  detectedAt: string;
}) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setEmail("");
      setIsSubmitting(false);
    }
  }, [open]);

  function close() {
    if (!isSubmitting) {
      onOpenChange(false);
    }
  }

  async function handleSend() {
    const trimmedEmail = email.trim();

    if (isSubmitting) {
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      toast.error("Please enter a valid email address.");

      return;
    }

    setIsSubmitting(true);

    try {
      await AiFaultService.shareAiFault({
        faultId,
        email: trimmedEmail,
        detectedAt,
      });
      toast.success("Email sent successfully.");
      onOpenChange(false);
    } catch {
      toast.error("Unable to send email. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const canSubmit = isValidEmail(email.trim());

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
              Send Email
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 px-5 py-4">
            <TextField
              isRequired
              isFullWidth
              type="email"
              label="Email"
              margin="dense"
              autoComplete="email"
              placeholder="Enter email address"
              value={email}
              disabled={isSubmitting}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleSend();
                }
              }}
            />

            <div className="mt-5 flex items-center justify-end gap-3">
              <TextButton type="button" disabled={isSubmitting} onClick={close}>
                Cancel
              </TextButton>
              <Button
                type="button"
                variant="filled"
                size="medium"
                isLoading={isSubmitting}
                disabled={!canSubmit || isSubmitting}
                onClick={() => void handleSend()}
              >
                Send
              </Button>
            </div>
          </div>
        </DialogContent>
      </Appear>
    </Dialog>
  );
}
