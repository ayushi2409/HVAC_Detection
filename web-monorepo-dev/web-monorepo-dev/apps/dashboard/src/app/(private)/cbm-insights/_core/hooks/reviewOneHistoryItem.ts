import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";

import { CBMService } from "../services/client";

export function useReviewOneCbmInsight() {
  const mutation = useMutation({
    mutationFn: CBMService.reviewCbmHistoryItem,
    mutationKey: ["reviewCbmHistoryItem"],
    onSuccess: () => {
      toast.success("CBM Alert have been reviewed successfully");
    },
    onError: () => {
      toast.error("Failed to review CBM alert");
    },
    onMutate: () => {
      toast.info("Reviewing CBM alert...");
    },
  });

  return { mutation };
}
