"use client";

import { Button } from "@nclarity/ui";
import { ClockIcon } from "@heroicons/react/24/outline";
import { useParams } from "next/navigation";
import { Fragment, useState } from "react";

import { useVpmSessionMutations } from "../../hooks/useVpmSessionMutations";
import { useActiveSession } from "../../queries/useActiveSession";
import { DiscardSessionModal } from "./discard-session-modal";

export function SessionBanner() {
  const { buildingId } = useParams() as { buildingId: string };
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const { data: activeSession } = useActiveSession(buildingId);

  const { discardMutation, isTransitioning, reviewMutation } =
    useVpmSessionMutations({
      buildingId,
      onDiscardSuccess: () => {
        setIsConfirmOpen(false);
      },
    });

  if (!activeSession) return null;

  return (
    <Fragment>
      <div className="flex w-full items-center justify-between rounded-xl border border-solid border-blue-300 bg-blue-50 px-6 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <ClockIcon className="h-6 w-6 text-blue-500" />
          <span className="text-base font-bold text-gray-900">
            {activeSession.status === "REVIEW"
              ? "vPM Session is in review"
              : "vPM Session is in progress"}
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Button
            variant="outlined"
            className="border-none bg-transparent text-sm font-bold text-gray-800 hover:bg-transparent hover:text-gray-900"
            disabled={isTransitioning}
            onClick={() => setIsConfirmOpen(true)}
          >
            End Session
          </Button>
          <Button
            disabled={isTransitioning}
            onClick={() => {
              reviewMutation.mutate(activeSession.id);
            }}
          >
            Review & Publish
          </Button>
        </div>
      </div>

      <DiscardSessionModal
        isOpen={isConfirmOpen}
        isLoading={discardMutation.isLoading}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => discardMutation.mutate(activeSession.id)}
      />
    </Fragment>
  );
}
