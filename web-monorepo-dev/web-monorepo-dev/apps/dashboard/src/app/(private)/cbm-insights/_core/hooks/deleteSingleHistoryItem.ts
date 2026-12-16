import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";

import { CBMService } from "../services/client";

export function useDeleteSingleHistoryItem(historyId: string) {
  const mutation = useMutation({
    mutationFn: CBMService.deleteSingleCbmHistoryItem,
    mutationKey: ["deleteSingleHistoryItem", historyId],
    onSuccess: () => {
      toast.success("CBM alert logs has been deleted successfully");
    },
    onError: () => {
      toast.error("Failed to delete CBM alert logs");
    },
    onMutate: () => {
      toast.info("Deleting CBM alert logs...");
    },
  });

  return {
    mutation,
  };
}
