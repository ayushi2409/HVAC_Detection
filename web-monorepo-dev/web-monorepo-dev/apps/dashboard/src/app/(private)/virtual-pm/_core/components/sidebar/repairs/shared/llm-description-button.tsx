"use client";

import { Button } from "@nclarity/ui";
import { cn } from "@nclarity/ui/utils";
import { SparklesIcon } from "@heroicons/react/24/solid";

import { useGenerateDescriptionMutation } from "../../../../hooks/use-generate-description-mutation";
import { useInspectedEquipmentStore } from "../../../../store/inspected-equipment";
import { useVpmSessionStore } from "../../../../store/vpm-session-store";

type LlmDescriptionButtonProps = {
  sessionId: string;
  title: string;
  equipmentId: string;
  flagIds: string[];
  description: string;
  onSuccess: (text: string) => void;
  disabled?: boolean;
};

export function LlmDescriptionButton({
  sessionId,
  title,
  equipmentId,
  flagIds,
  description,
  onSuccess,
  disabled,
}: LlmDescriptionButtonProps) {
  const { inspectedEquipmentId } = useInspectedEquipmentStore();
  const { selectedSnapshots } = useVpmSessionStore();
  const inUseSnapshotId = selectedSnapshots.find(
    (s) => s.equipmentId === inspectedEquipmentId,
  )?.vpmSnapshotId;

  const mode = description.trim() ? "enhance" : "generate";

  const { mutate, isLoading } = useGenerateDescriptionMutation(
    sessionId,
    onSuccess,
  );

  const isDisabled =
    disabled || !inUseSnapshotId || !title.trim() || !equipmentId;

  return (
    <Button
      type="button"
      variant="outlined"
      isLoading={isLoading}
      disabled={isDisabled}
      className="text-brand mb-3 flex items-center gap-1 border-0 text-xs font-medium shadow-none"
      onClick={() =>
        mutate({
          mode,
          title,
          equipmentId,
          snapshotId: inUseSnapshotId as string,
          flagIds,
          ...(mode === "enhance" ? { description } : {}),
        })
      }
    >
      <SparklesIcon className={cn("h-3 w-3", isLoading && "animate-pulse")} />
      {isLoading ? (
        <span>
          {mode === "enhance" ? "Enhancing" : "Writing"}
          <span
            className="inline-block animate-bounce"
            style={{ animationDelay: "0ms" }}
          >
            .
          </span>
          <span
            className="inline-block animate-bounce"
            style={{ animationDelay: "150ms" }}
          >
            .
          </span>
          <span
            className="inline-block animate-bounce"
            style={{ animationDelay: "300ms" }}
          >
            .
          </span>
        </span>
      ) : (
        "Write With AI"
      )}
    </Button>
  );
}
