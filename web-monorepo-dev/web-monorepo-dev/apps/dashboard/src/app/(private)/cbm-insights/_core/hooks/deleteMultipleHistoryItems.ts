import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import type { HTTPError } from "ky";

import { CBMService } from "../services/client";

type ApiErrorResponse = {
  status: boolean;
  message: string;
};

function isKyError(error: unknown): error is HTTPError {
  return error instanceof Error && "response" in error;
}

export function useDeleteMultipleHistoryItem() {
  const mutation = useMutation({
    mutationFn: CBMService.deleteMultiplesCbmHistoryItems,
    mutationKey: ["deleteMultipleHistoryItem"],
    onMutate: () => {
      toast.info("Deleting all cbm alert logs...");
    },
    onSuccess: () => {
      toast.success("Successfully deleted all cbm alert logs.");
    },

    onError: async (error) => {
      if (isKyError(error)) {
        try {
          const { message } = (await error.response.json()) as ApiErrorResponse;

          if (message === "CBMAlerts - Alerts not resolved") {
            toast.error("Failed to delete. Alerts must be resolved first.");

            return;
          }
        } catch (err) {
          console.warn("Could not parse error response", err);
        }
      }

      toast.error("Failed to delete all cbm alert logs.");
    },
  });

  return {
    mutation,
  };
}
