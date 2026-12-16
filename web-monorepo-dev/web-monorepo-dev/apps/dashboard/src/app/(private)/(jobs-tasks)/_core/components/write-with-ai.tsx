"use client";

import { Button, toast } from "@nclarity/ui";
import { SparklesIcon } from "@heroicons/react/24/solid";
import { useMutation } from "@tanstack/react-query";
import { HTTPError } from "ky";

import { TasksService } from "../../tasks/_core/services/tasks.service";
import type { TaskDescriptionResult } from "../../tasks/_core/types/create-task";

export type WriteWithAiButtonProps = {
  // "write" generates a description from a chart telemetry point (needs
  // telemetryId + timestamp). "enhance" rewrites an existing description
  // for readability (needs description). Left unset for callers (e.g. the
  // job description form) that don't have a generation source wired up yet
  // — the button stays disabled then.
  mode?: "write" | "enhance";
  telemetryId?: string;
  timestamp?: string;
  description?: string;
  onGenerated?: (description: string) => void;
};

type MutationInput =
  | { kind: "write"; telemetryId: string; timestamp: string }
  | { kind: "enhance"; description: string };

function formatTaskDescription(result: TaskDescriptionResult): string {
  const causes = result.possible_cause.map((cause) => `- ${cause}`).join("\n");
  const checks = result.recommendation_checks
    .map((check) => `- ${check}`)
    .join("\n");

  return [
    result.note,
    causes && `Possible causes:\n${causes}`,
    checks && `Recommended checks:\n${checks}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

async function runMutation(input: MutationInput): Promise<string> {
  if (input.kind === "write") {
    const result = await TasksService.getTaskDescription({
      telemetryId: input.telemetryId,
      timestamp: input.timestamp,
    });

    return formatTaskDescription(result);
  }

  const result = await TasksService.enhanceTaskDescription({
    description: input.description,
  });

  return result.description;
}

export function WriteWithAiButton({
  mode,
  telemetryId,
  timestamp,
  description,
  onGenerated,
}: WriteWithAiButtonProps) {
  const { mutate, isLoading } = useMutation({
    mutationFn: runMutation,
    onSuccess: (description) => {
      onGenerated?.(description);
    },
    onError: async (error: unknown) => {
      let message = "Failed to generate a description";

      try {
        if (error instanceof HTTPError) {
          const body = await error.response.json();

          if (body?.message) message = body.message;
        } else if (error instanceof Error) {
          message = error.message;
        }
      } catch {
        if (error instanceof Error) message = error.message;
      }

      toast.error(message);
    },
  });

  const canWrite =
    mode === "write" && Boolean(telemetryId) && Boolean(timestamp);
  const canEnhance = mode === "enhance" && Boolean(description?.trim());
  const isDisabled = !onGenerated || isLoading || !(canWrite || canEnhance);

  return (
    <Button
      disabled={isDisabled}
      isLoading={isLoading}
      type="button"
      variant="outlined"
      className="text-brand mb-1 flex items-center gap-1 border-0 text-xs font-medium shadow-none"
      onClick={() => {
        if (!onGenerated) return;

        if (canWrite && telemetryId && timestamp) {
          mutate({ kind: "write", telemetryId, timestamp });
        } else if (canEnhance && description) {
          mutate({ kind: "enhance", description });
        }
      }}
    >
      <SparklesIcon className="h-3 w-3" />
      {mode === "enhance" ? "Enhance With AI" : "Write With AI"}
    </Button>
  );
}
