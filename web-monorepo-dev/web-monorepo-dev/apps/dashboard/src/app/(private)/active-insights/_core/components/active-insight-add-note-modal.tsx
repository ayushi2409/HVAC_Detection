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
  Textarea,
  toast,
} from "@nclarity/ui";
import { useEffect, useState } from "react";

import { AiFaultService } from "../service";

export function ActiveInsightAddNoteModal({
  open,
  onOpenChange,
  faultId,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  faultId: number;
  onSuccess?: () => void;
}) {
  const [userName, setUserName] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setUserName("");
      setNote("");
      setIsSubmitting(false);
    }
  }, [open]);

  function close() {
    if (!isSubmitting) {
      onOpenChange(false);
    }
  }

  async function handleSubmit() {
    const trimmedNote = note.trim();
    const trimmedUser = userName.trim();

    if (!trimmedNote || !trimmedUser || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      await AiFaultService.createAiFaultNote({
        faultId,
        note: trimmedNote,
        userName: trimmedUser,
      });
      toast.success("Note added.");
      onOpenChange(false);
      onSuccess?.();
    } catch {
      toast.error("Unable to add note. Try again.");
    } finally {
      setIsSubmitting(false);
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
              Add note
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 px-5 py-4">
            <TextField
              isRequired
              isFullWidth
              label="Your name"
              margin="dense"
              autoComplete="name"
              placeholder="Enter your name"
              value={userName}
              disabled={isSubmitting}
              onChange={(e) => setUserName(e.target.value)}
            />
            <Textarea
              isRequired
              isFullWidth
              label="Note"
              margin="dense"
              rows={4}
              placeholder="Write your note…"
              value={note}
              disabled={isSubmitting}
              onChange={(e) => setNote(e.target.value)}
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
                disabled={isSubmitting || !(note.trim() && userName.trim())}
                onClick={() => void handleSubmit()}
              >
                Save note
              </Button>
            </div>
          </div>
        </DialogContent>
      </Appear>
    </Dialog>
  );
}
