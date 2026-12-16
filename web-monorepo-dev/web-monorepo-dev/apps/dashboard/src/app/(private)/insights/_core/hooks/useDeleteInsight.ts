import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";

import { CustomInsightsService } from "../service";

export function useDeleteInsight(props: { onSuccess: () => void }) {
  const [showConfirm, setShowConfirm] = useState(true);
  const toastId = useRef<string | number>("");
  const queryClient = useQueryClient();

  const deleteInsightMutation = useMutation({
    mutationFn: CustomInsightsService.deleteRule,
    mutationKey: ["deleteInsight"],
    onMutate: () => {
      toastId.current = toast.loading("Deleting insight");
    },
    onSuccess: () => {
      toast.success("Insight deleted successfully", {
        id: toastId.current,
      });
      queryClient.invalidateQueries({
        queryKey: ["customInsights"],
        exact: false,
      });
      props.onSuccess();
      setShowConfirm(false);
    },
    onError: async (err: unknown) => {
      // Ky throws HTTPError for non-2xx. Extract backend message if present without nested try/catch.
      const response = (err as { response?: Response })?.response;
      const body: unknown = response
        ? await response.json().catch(() => undefined)
        : undefined;

      const message =
        (body as unknown as { message?: string })?.message ||
        (body as unknown as { error?: string })?.error ||
        "Unable to delete insight, please try again";

      toast.error(message, {
        id: toastId.current,
      });
    },
    retry: false,
  });

  return {
    deleteInsightMutation,
    showConfirm,
    setShowConfirm,
  };
}
