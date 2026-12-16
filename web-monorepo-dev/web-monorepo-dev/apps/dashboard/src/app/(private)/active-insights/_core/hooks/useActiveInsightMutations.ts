import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";

import {
  AiFaultCategory,
  InsightType,
  type ActiveInsightRow,
  type AiFaultCategory as AiFaultCategoryType,
} from "../aiFaults.api";
import { getAiFaultsQueryDefinition } from "../queries";
import { AiFaultService } from "../service";

type MutationContext = {
  previousFaults: ActiveInsightRow[] | null;
};

export function useActiveInsightMutations(faultId: number, deviceId: string) {
  const toastId = useRef<string | number>("");
  const queryClient = useQueryClient();
  const { queryKey } = getAiFaultsQueryDefinition();

  const updateFaultsCache = (
    updater: (faults: ActiveInsightRow[]) => ActiveInsightRow[],
  ): ActiveInsightRow[] | null => {
    const previous = queryClient.getQueryData<ActiveInsightRow[]>(queryKey);

    if (!previous) {
      return null;
    }

    queryClient.setQueryData<ActiveInsightRow[]>(queryKey, updater(previous));

    return previous;
  };

  const markReviewedMutation = useMutation<
    void,
    unknown,
    void,
    MutationContext
  >({
    mutationFn: () => AiFaultService.markAiFaultReviewed(faultId, true),
    mutationKey: ["markAiFaultReviewed", faultId],
    onMutate: async () => {
      toastId.current = toast.loading("Marking as reviewed");
      await queryClient.cancelQueries({ queryKey });

      return {
        previousFaults: updateFaultsCache((faults) =>
          faults.map((fault) =>
            fault.insight_type === InsightType.AiInsight && fault.id === faultId
              ? { ...fault, is_reviewed: true }
              : fault,
          ),
        ),
      };
    },
    onSuccess: () => {
      toast.success("Insight marked as reviewed", { id: toastId.current });
    },
    onError: async (err, _vars, context) => {
      if (context?.previousFaults) {
        queryClient.setQueryData(queryKey, context.previousFaults);
      }

      const response = (err as { response?: Response })?.response;
      const body: unknown = response
        ? await response.json().catch(() => null)
        : null;

      toast.error(
        (body as { message?: string })?.message ||
          (body as { error?: string })?.error ||
          "Unable to mark as reviewed. Please try again.",
        { id: toastId.current },
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey, exact: false });
    },
    retry: false,
  });

  const resolveMutation = useMutation<
    void,
    unknown,
    {
      qualityLabel: AiFaultCategoryType;
      feedback: string;
      mlInstruction: boolean;
      immediateService: boolean;
    },
    MutationContext
  >({
    mutationFn: (input) =>
      AiFaultService.resolveAiFault({
        id: faultId,
        deviceId,
        qualityLabel: input.qualityLabel,
        feedback: input.feedback,
        mlInstruction: input.mlInstruction,
        immediateService: input.immediateService,
      }),
    mutationKey: ["resolveAiFault", faultId],
    onMutate: async (input) => {
      toastId.current = toast.loading("Resolving insight");
      await queryClient.cancelQueries({ queryKey });

      const isCorrect = input.qualityLabel === AiFaultCategory.Valid;

      return {
        previousFaults: updateFaultsCache((faults) =>
          faults.map((fault) =>
            fault.insight_type === InsightType.AiInsight && fault.id === faultId
              ? {
                  ...fault,
                  is_resolved: true,
                  is_correct: isCorrect,
                  quality_label: input.qualityLabel,
                  feedback: input.feedback || null,
                }
              : fault,
          ),
        ),
      };
    },
    onSuccess: () => {
      toast.success("Insight resolved successfully", { id: toastId.current });
    },
    onError: async (err, _vars, context) => {
      if (context?.previousFaults) {
        queryClient.setQueryData(queryKey, context.previousFaults);
      }

      const response = (err as { response?: Response })?.response;
      const body: unknown = response
        ? await response.json().catch(() => null)
        : null;

      toast.error(
        (body as { message?: string })?.message ||
          (body as { error?: string })?.error ||
          "Unable to resolve this insight. Please try again.",
        { id: toastId.current },
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey, exact: false });
    },
    retry: false,
  });

  const confirmMarkReviewed = () =>
    markReviewedMutation.mutateAsync().then(
      () => true,
      () => false,
    );

  const confirmResolve = (input: {
    qualityLabel: AiFaultCategoryType;
    feedback: string;
    mlInstruction: boolean;
    immediateService: boolean;
  }) =>
    resolveMutation.mutateAsync(input).then(
      () => true,
      () => false,
    );

  return { confirmMarkReviewed, confirmResolve };
}
