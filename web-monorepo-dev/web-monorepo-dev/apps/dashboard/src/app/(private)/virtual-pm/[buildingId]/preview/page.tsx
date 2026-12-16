"use client";

import { Button, IconButton } from "@nclarity/ui";
import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment, useState } from "react";

import { AcknowledgmentView } from "../../_core/components/review/acknowledgment-view";
import { ReportPreview } from "../../_core/components/review/report-preview";
import { PublishModal } from "../../_core/components/sidebar/confirmationModal";
import { DiscardSessionModal } from "../../_core/components/sidebar/discard-session-modal";
import { useVpmSessionMutations } from "../../_core/hooks/useVpmSessionMutations";
import { VirtualPMQueryKeys } from "../../_core/queries/queryKeys";
import { VirtualPMService } from "../../_core/services/client";
import { PublishSessionResult } from "../../_core/types/vpm-session";

type ReviewState =
  | "review"
  | "publish-confirm"
  | "discard-confirm"
  | "loading"
  | "timeout"
  | "acknowledgment"
  | "send-report";

export default function PreviewPage({
  params,
}: {
  params: { buildingId: string };
}) {
  const buildingId = params.buildingId;
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeSessionId = searchParams.get("activeSession");

  const [currentState, setCurrentState] = useState<ReviewState>("review");
  const [isDiscardModalOpen, setIsDiscardModalOpen] = useState(false);
  const [publishResult, setPublishResult] =
    useState<PublishSessionResult | null>(null);

  const { data: sessionData } = useQuery({
    queryKey: VirtualPMQueryKeys.session(activeSessionId ?? ""),
    queryFn: () => VirtualPMService.getSession(activeSessionId ?? ""),
    enabled: !!activeSessionId && currentState === "acknowledgment",
  });

  const queryClient = useQueryClient();

  const { discardMutation, isTransitioning, publishMutation } =
    useVpmSessionMutations({
      buildingId,
      onDiscardSuccess: () => {
        setIsDiscardModalOpen(false);
        router.push(`/virtual-pm/${buildingId}`);
      },
      onPublishSuccess: (result) => {
        setPublishResult(result);
        setCurrentState("acknowledgment");
      },
    });

  const handleMakeChanges = async () => {
    if (!activeSessionId) return;
    try {
      await VirtualPMService.updateSession(activeSessionId, {
        status: "IN_PROGRESS",
      });
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.equipmentReport(activeSessionId, ""),
      });
      router.push(`/virtual-pm/${buildingId}`);
    } catch (error) {
      console.error("Failed to revert session to IN_PROGRESS:", error);
    }
  };

  const handlePublish = () => {
    setCurrentState("publish-confirm");
  };

  if (currentState === "acknowledgment") {
    return (
      <AcknowledgmentView
        buildingId={buildingId}
        sessionId={activeSessionId ?? ""}
        sessionData={sessionData}
        publishResult={publishResult}
        onRetry={() => {
          if (activeSessionId) publishMutation.mutate(activeSessionId);
        }}
      />
    );
  }

  return (
    <Fragment>
      {/* Top Bar */}
      <div className="-mx-4 -mt-4 flex flex-row items-center justify-between bg-white p-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex items-center gap-4">
          <IconButton
            variant="outlined"
            className="rounded-lg border-2 border-solid border-gray-300"
            disabled={currentState === "loading"}
            onClick={() => router.back()}
          >
            <ChevronLeftIcon className="h-6 w-6 text-black" />
          </IconButton>
          <div>
            <h1 className="m-0 p-0 text-xl font-bold text-gray-900">
              Review vPM Session
            </h1>
            <p className="m-0 text-xs font-medium text-gray-500">
              Step 2 of 2: Review and Publish
            </p>
          </div>
        </div>

        <div className="flex flex-row items-center gap-3">
          <Button
            variant="outlined"
            className="border-none font-semibold text-red-600 hover:bg-red-50"
            disabled={isTransitioning || currentState === "loading"}
            onClick={() => setIsDiscardModalOpen(true)}
          >
            Discard Session
          </Button>
          <Button
            variant="outlined"
            className="border-none"
            disabled={isTransitioning || currentState === "loading"}
            onClick={handleMakeChanges}
          >
            Make Changes
          </Button>
          <Button
            className="px-6 font-semibold"
            disabled={isTransitioning || currentState === "loading"}
            onClick={handlePublish}
          >
            Publish to BuildOps
          </Button>
        </div>
      </div>

      <main className="relative h-[calc(100vh-140px)] min-h-[600px] w-full overflow-hidden">
        {currentState === "review" ? (
          <ReportPreview sessionId={activeSessionId ?? ""} />
        ) : null}

        {publishMutation.isLoading ? (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
              <div className="border-brand-500 h-16 w-16 animate-spin rounded-full border-4 border-t-transparent" />
              <p className="text-lg font-bold text-gray-900">
                Publishing to BuildOps...
              </p>
            </div>
          </div>
        ) : null}
      </main>

      <DiscardSessionModal
        isOpen={isDiscardModalOpen}
        isLoading={discardMutation.isLoading}
        onClose={() => setIsDiscardModalOpen(false)}
        onConfirm={() => {
          discardMutation.mutate(activeSessionId ?? "");
        }}
      />
      <PublishModal
        isOpen={currentState === "publish-confirm"}
        isLoading={publishMutation.isLoading}
        onClose={() => setCurrentState("review")}
        onConfirm={() => {
          publishMutation.mutate(activeSessionId ?? "");
        }}
      />
    </Fragment>
  );
}
