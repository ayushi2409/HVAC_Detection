import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";

import { VirtualPMService } from "../services/client";
import type { GenerateDescriptionPayload } from "../types/vpm-session";

export function useGenerateDescriptionMutation(
  sessionId: string,
  onSuccessCallback?: (description: string) => void,
) {
  return useMutation({
    mutationFn: (payload: GenerateDescriptionPayload) =>
      VirtualPMService.createDescription(sessionId, payload),
    onSuccess: (data) => {
      if (data?.description) {
        onSuccessCallback?.(data.description);
      }
    },
    onError: (error: { status?: number }) => {
      if (error?.status === 504) {
        toast.error("AI request timed out. Please try again.");
      } else {
        toast.error("AI service unavailable. Please try again later.");
      }
    },
  });
}
