import { useMutation } from "@tanstack/react-query";

import { CustomInsightsService } from "@/app/(private)/insights/_core/service";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";

export function useResolveAlertsMutation() {
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();

  const mutation = useMutation({
    mutationFn: CustomInsightsService.resolveAlertsByRuleId,
    mutationKey: ["resolveAlertsByRuleId"],
    onMutate: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Resolving all alerts for this insight... ",
        variant: "info",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        open: true,
        message: "All alerts were resolved successfully",
        variant: "success",
      });
    },
    onError: () => {
      setFeedbackMessagesState({
        open: true,
        message:
          "Unable to resolve all alerts for this insight. Please try again.",
        variant: "error",
      });
    },
  });

  return mutation;
}
