"use client";

import {
  Appear,
  Button,
  CheckboxField,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  SelectField,
  SelectItem,
  TextButton,
  Textarea,
} from "@nclarity/ui";
import { useEffect, useMemo, useState } from "react";

import {
  AiFaultCategory,
  type AiFaultCategory as AiFaultCategoryType,
} from "../aiFaults.api";

const RESOLVE_OPTIONS: { label: string; value: AiFaultCategoryType }[] = [
  { label: "Valid", value: AiFaultCategory.Valid },
  { label: "Invalid", value: AiFaultCategory.Invalid },
];

export function ResolveInsightModal({
  open,
  onOpenChange,
  onSubmit,
  instructions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: {
    qualityLabel: AiFaultCategoryType;
    feedback: string;
    mlInstruction: boolean;
    immediateService: boolean;
  }) => boolean | void | Promise<boolean | void>;
  instructions?: string | null;
}) {
  const options = useMemo(() => RESOLVE_OPTIONS, []);
  const previousInstructions = useMemo(
    () =>
      (instructions ?? "")
        .split("~")
        .map((item) => item.trim())
        .filter((item) => item.length > 0),
    [instructions],
  );
  const [selectedResolve, setSelectedResolve] = useState<
    AiFaultCategoryType | ""
  >("");
  const [feedback, setFeedback] = useState<string>("");
  const [includeMlInstruction, setIncludeMlInstruction] = useState(false);
  const [immediateService, setImmediateService] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setSelectedResolve("");
      setFeedback("");
      setIncludeMlInstruction(false);
      setImmediateService(false);
      setIsSubmitting(false);
    }
  }, [open]);

  function close() {
    if (!isSubmitting) {
      onOpenChange(false);
    }
  }

  async function handleResolve() {
    if (!selectedResolve || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await Promise.resolve(
        onSubmit({
          qualityLabel: selectedResolve,
          feedback: feedback.trim(),
          mlInstruction: includeMlInstruction,
          immediateService,
        }),
      );

      if (result !== false) {
        onOpenChange(false);
      }
    } catch {
      // Keep dialog open; caller should surface errors (e.g. toast).
    } finally {
      setIsSubmitting(false);
    }
  }

  const canSubmit = Boolean(selectedResolve);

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
        <DialogContent className="w-full max-w-2xl p-0">
          <DialogHeader className="rounded-t-lg border-b border-solid border-neutral-200 bg-white px-5 py-4">
            <DialogTitle className="m-0 text-base font-semibold text-black/90">
              Resolve Insight
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 px-5 py-4">
            {previousInstructions.length > 0 ? (
              <div className="rounded-md border border-solid border-neutral-200 bg-neutral-50 px-4 py-3">
                <p className="m-0 text-sm font-semibold text-black/90">
                  Previous Instructions
                </p>
                <ul className="mb-0 mt-2 list-disc space-y-1 pl-5 text-sm text-black/70">
                  {previousInstructions.map((instruction, index) => (
                    <li key={index}>{instruction}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <SelectField
              isFullWidth
              label="Resolve"
              value={selectedResolve}
              placeholder="Select a resolve"
              margin="dense"
              onValueChange={(v) => {
                if (
                  v === AiFaultCategory.Valid ||
                  v === AiFaultCategory.Invalid
                ) {
                  setSelectedResolve(v);
                } else {
                  setSelectedResolve("");
                }
              }}
            >
              {options.map((opt) => (
                <SelectItem
                  key={opt.value}
                  value={opt.value}
                  className="font-semibold"
                >
                  {opt.label}
                </SelectItem>
              ))}
            </SelectField>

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

            <div className="mt-5 flex items-start justify-between gap-3">
              <div className="flex flex-col gap-2">
                <CheckboxField
                  fieldSize="medium"
                  className="!mb-0 max-w-xs items-start [&_label]:leading-snug [&_label]:text-black/60"
                  checked={includeMlInstruction}
                  disabled={isSubmitting}
                  label="Make this a Machine Learning instruction."
                  onCheckedChange={(checked) =>
                    setIncludeMlInstruction(checked === true)
                  }
                />
                <CheckboxField
                  fieldSize="medium"
                  className="!mb-0 max-w-xs items-start [&_label]:leading-snug [&_label]:text-black/60"
                  checked={immediateService}
                  disabled={isSubmitting}
                  label="Immediate service required."
                  onCheckedChange={(checked) =>
                    setImmediateService(checked === true)
                  }
                />
              </div>
              <div className="flex items-center gap-3">
                <TextButton
                  type="button"
                  disabled={isSubmitting}
                  onClick={close}
                >
                  Cancel
                </TextButton>
                <Button
                  type="button"
                  variant="filled"
                  size="medium"
                  disabled={!canSubmit || isSubmitting}
                  isLoading={isSubmitting}
                  onClick={() => void handleResolve()}
                >
                  Resolve
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Appear>
    </Dialog>
  );
}
