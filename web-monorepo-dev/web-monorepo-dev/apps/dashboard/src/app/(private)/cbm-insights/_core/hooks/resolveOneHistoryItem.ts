import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";

import { CBMService } from "../services/client";

export function useResolveOneCbmInsight() {
  const mutation = useMutation({
    mutationFn: CBMService.resolveCbmHistoryItem,
    mutationKey: ["resolveCbmHistoryItem"],
    onSuccess: () => {
      toast.success("CBM Alert have been resolved successfully");
    },
    onError: () => {
      toast.error("Failed to resolve CBM alert");
    },
    onMutate: () => {
      toast.info("Resolving CBM alert...");
    },
  });

  return { mutation };
}
