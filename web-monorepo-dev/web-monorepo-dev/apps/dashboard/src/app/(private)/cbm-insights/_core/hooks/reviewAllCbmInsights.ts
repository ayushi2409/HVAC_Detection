import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";

import { CBMService } from "../services/client";

export function useReviewAllCbmInsights() {
  const mutation = useMutation({
    mutationFn: CBMService.reviewAllCbmInsights,
    mutationKey: ["reviewAllCbmInsightsByBuildingId"],
    onSuccess: () => {
      toast.success("All insights have been reviewed successfully");
    },
    onError: () => {
      toast.error("Failed to review insights");
    },
    onMutate: () => {
      toast.info("Reviewing insights...");
    },
  });

  return { mutation };
}
