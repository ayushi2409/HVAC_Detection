"use client";

import {
  LinkIcon,
  PaperAirplaneIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useRef, useState } from "react";

import { Button } from "../button/component";
import { IconButton } from "../button/icon";
import { TextButton } from "../button/text";
import { TextField } from "../text-field/component";
import { Dialog, DialogContent } from "./components";

export type SendReportModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSend: (recipients: string[]) => void;
  isSending?: boolean;
  onCopyLink?: () => void;
};

export function SendReportModal({
  isOpen,
  onClose,
  onSend,
  isSending = false,
  onCopyLink,
}: SendReportModalProps) {
  const [inputValue, setInputValue] = useState("");
  const [recipients, setRecipients] = useState<string[]>([]);
  const [showInvalid, setShowInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClose = () => {
    setInputValue("");
    setRecipients([]);
    setShowInvalid(false);
    onClose();
  };

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const removeRecipient = (email: string) => {
    setRecipients((prev) => prev.filter((r) => r !== email));
  };

  // Commits whatever is currently typed into a confirmed recipient tag.
  // Used by every "the user is done with this entry" signal (delimiter
  // keys, blur) that isn't the Send button itself — Send has its own
  // self-contained commit-then-send logic in handleSend.
  const commitPending = () => {
    const trimmed = inputValue.trim();

    if (!trimmed) return;

    if (!isValidEmail(trimmed)) {
      setShowInvalid(true);

      return;
    }

    if (!recipients.includes(trimmed)) {
      setRecipients((prev) => [...prev, trimmed]);
    }
    setInputValue("");
    setShowInvalid(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!inputValue.trim()) {
      if (e.key === "Backspace" && recipients.length > 0) {
        removeRecipient(recipients[recipients.length - 1]);
      }

      return;
    }

    if (e.key === "Enter" || e.key === "," || e.key === ";") {
      // These keys would otherwise insert a character or submit a form —
      // suppress that and commit the pending text as a tag instead.
      e.preventDefault();
      commitPending();
    } else if (e.key === "Tab") {
      // Don't preventDefault — focus should still move on. Commit first so
      // the tag reflects before focus leaves.
      commitPending();
    }
  };

  const handleBlur = () => {
    commitPending();
  };

  const handleSend = () => {
    const trimmed = inputValue.trim();
    let finalRecipients = recipients;

    if (trimmed) {
      if (!isValidEmail(trimmed)) {
        setShowInvalid(true);

        return;
      }

      finalRecipients = recipients.includes(trimmed)
        ? recipients
        : [...recipients, trimmed];
      setRecipients(finalRecipients);
      setInputValue("");
      setShowInvalid(false);
    }

    if (finalRecipients.length === 0) return;

    onSend(finalRecipients);
  };

  return (
    <Dialog
      modal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent asChild>
        <div className="h-fit w-full max-w-[516px] select-none overflow-hidden rounded-[16px] border border-solid border-[#f1f5f9] bg-white shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)]">
          {/* Header */}
          <div className="relative flex items-center justify-between border-b border-gray-100 px-6 py-4">
            <h2 className="text-[18px] font-semibold text-gray-900">
              Send Report
            </h2>
            <IconButton variant="outlined" onClick={handleClose}>
              <XMarkIcon className="h-5 w-5" />
            </IconButton>
          </div>

          {/* Body */}
          <div className="px-6 py-5">
            <TextField
              ref={inputRef}
              isFullWidth
              type="email"
              label="Share to"
              fieldSize="small"
              margin="dense"
              value={inputValue}
              placeholder="Enter Email address"
              invalid={showInvalid}
              helperText={
                showInvalid ? "Enter a valid email address" : undefined
              }
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (showInvalid) setShowInvalid(false);
              }}
            />

            {recipients.length > 0 ? (
              <div className="mt-1 flex flex-wrap gap-2">
                {recipients.map((email) => (
                  <span
                    key={email}
                    className="flex items-center gap-1 rounded-full border border-gray-200 bg-gray-100 px-3 py-1 text-[13px] text-gray-700"
                  >
                    {email}
                    <IconButton
                      variant="outlined"
                      aria-label={`Remove ${email}`}
                      className="ml-0.5 h-4 w-4 border-none p-0 text-gray-400"
                      onClick={() => removeRecipient(email)}
                    >
                      <XMarkIcon className="h-3.5 w-3.5" />
                    </IconButton>
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
            {onCopyLink ? (
              <TextButton variant="outlined" size="small" onClick={onCopyLink}>
                <LinkIcon className="h-4 w-4" />
                Copy Link
              </TextButton>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <Button
                variant="outlined"
                size="small"
                className="border-none shadow-none"
                onClick={handleClose}
              >
                Cancel
              </Button>
              <Button
                size="small"
                isLoading={isSending}
                disabled={
                  (recipients.length === 0 &&
                    !isValidEmail(inputValue.trim())) ||
                  isSending
                }
                onClick={handleSend}
              >
                <PaperAirplaneIcon className="h-4 w-4" />
                Send
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
