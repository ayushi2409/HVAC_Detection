import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";

import { CBMService } from "../services/client";

export function useResolveAllCbmInsights() {
  const mutation = useMutation({
    mutationFn: CBMService.resolveAllCbmInsights,
    mutationKey: ["resolveAllCbmInsightsByBuildingId"],
    onSuccess: () => {
      toast.success("All insights have been resolved successfully");
    },
    onError: () => {
      toast.error("Failed to resolve insights");
    },
    onMutate: () => {
      toast.info("Resolving insights...");
    },
  });

  return { mutation };
}
