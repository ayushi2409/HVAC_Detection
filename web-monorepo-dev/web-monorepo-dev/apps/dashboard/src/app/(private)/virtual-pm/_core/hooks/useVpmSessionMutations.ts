import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { useRouter } from "next/navigation";

import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";
import { useVpmSessionStore } from "../store/vpm-session-store";
import { PublishSessionResult } from "../types/vpm-session";

export function useVpmSessionMutations({
  buildingId,
  onDiscardSuccess,
  onPublishSuccess,
}: {
  buildingId: string;
  onDiscardSuccess?: () => void;
  onPublishSuccess?: (result: PublishSessionResult) => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { clearSession, selectedSnapshots } = useVpmSessionStore();

  const discardMutation = useMutation({
    mutationFn: (sessionId: string) =>
      VirtualPMService.discardSession(sessionId),
    onSuccess: () => {
      clearSession();
      queryClient.invalidateQueries(
        VirtualPMQueryKeys.activeSession(buildingId),
      );
      onDiscardSuccess?.();
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      if (selectedSnapshots.length === 0) {
        throw new Error(
          "Please select at least one snapshot to proceed with review.",
        );
      }

      await Promise.all(
        selectedSnapshots.map((snap) =>
          VirtualPMService.selectSnapshot(sessionId, {
            equipmentId: snap.equipmentId,
            vpmSnapshotId: snap.vpmSnapshotId,
          }),
        ),
      );

      return VirtualPMService.updateSession(sessionId, { status: "REVIEW" });
    },
    onSuccess: (_, sessionId) => {
      toast.success("Session transitioned to review successfully");
      queryClient.invalidateQueries(
        VirtualPMQueryKeys.activeSession(buildingId),
      );

      const searchParams = new URLSearchParams({ activeSession: sessionId });

      router.push(
        `/virtual-pm/${buildingId}/preview?${searchParams.toString()}`,
      );
    },
    onError: async (error: unknown) => {
      let message =
        selectedSnapshots.length === 0
          ? "Please select at least one snapshot to proceed with review."
          : "Failed to start review";

      try {
        if (error instanceof HTTPError) {
          const body = await error.response.json();

          if (body?.message) message = body.message;
        } else if (error instanceof Error) {
          message = error.message;
        }
      } catch {
        if (error instanceof Error) message = error.message;
      }
      toast.error(message);
    },
  });

  const publishMutation = useMutation({
    mutationFn: (sessionId: string) =>
      VirtualPMService.publishSession(sessionId),
    onSuccess: (result) => {
      toast.success("Session published successfully!");
      clearSession();
      queryClient.invalidateQueries(
        VirtualPMQueryKeys.activeSession(buildingId),
      );
      queryClient.invalidateQueries(
        VirtualPMQueryKeys.buildOpsJobs(buildingId),
      );

      onPublishSuccess?.(result);
    },
    onError: async (error: unknown) => {
      let message = "Failed to publish session";

      try {
        if (error instanceof HTTPError) {
          const body = await error.response.json();

          if (body?.message) message = body.message;
        } else if (error instanceof Error) {
          message = error.message;
        }
      } catch {
        if (error instanceof Error) message = error.message;
      }
      toast.error(message);
    },
  });

  return {
    discardMutation,
    reviewMutation,
    publishMutation,
    isTransitioning:
      discardMutation.isLoading ||
      reviewMutation.isLoading ||
      publishMutation.isLoading,
  };
}
