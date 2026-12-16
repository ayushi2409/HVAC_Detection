"use client";

import { useMutation } from "@tanstack/react-query";

import { unmarkBuildingToDelete } from "@/app/(private)/buildings/_core/store/actions";
import BuildingsService from "../../../app/(private)/buildings/_core/client";
import { useFeedbackMessagesContext } from "../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";

type useDeleteBuildingOptions = {
  onSuccess?: () => void;
};

export function useDeleteBuilding(options: useDeleteBuildingOptions = {}) {
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();

  const buildingDeleteMutation = useMutation({
    mutationFn: BuildingsService.deleteBuilding,
    mutationKey: ["deleteBuilding"],
    onSuccess: () => {
      setFeedbackMessagesState({
        open: true,
        variant: "success",
        message: "Building deleted successfully",
      });
      if (options.onSuccess) {
        options.onSuccess();
      }
      unmarkBuildingToDelete();
    },
    onError: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Unable to delete building, please try again",
        variant: "error",
      });
    },
    retry: false,
  });

  const deleteBuilding = (buildingId: string) => {
    buildingDeleteMutation.mutate(buildingId);
  };

  return {
    deleteBuilding,
  };
}
