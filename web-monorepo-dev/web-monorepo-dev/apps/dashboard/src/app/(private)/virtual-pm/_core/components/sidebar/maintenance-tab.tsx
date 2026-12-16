"use client";

import { Button, IconButton, RocketIcon } from "@nclarity/ui";
import { ChevronLeftIcon, PlayIcon } from "@heroicons/react/24/solid";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DateTime } from "luxon";

import { VirtualPMQueryKeys } from "../../queries/queryKeys";
import { useActiveSession } from "../../queries/useActiveSession";
import { VirtualPMService } from "../../services/client";
import { useExportListStore } from "../../store/use-export-list";
import { useVpmSessionStore } from "../../store/vpm-session-store";
import { EquipmentAccordion } from "./equipment-accordion";
import { JobList } from "./job-list";
import { UnmappedView } from "./unmapped-view";

type EquipmentItem = {
  id: string;
  name: string;
};

type MaintenanceTabProps = {
  sessionId?: string;
  buildingId: string;
  equipment: EquipmentItem[];
  jobName?: string;
  dueDate?: string;
  isUnmapped?: boolean;
};

export function MaintenanceTab({
  sessionId,
  buildingId,
  equipment,
  jobName,
  dueDate,
  isUnmapped,
}: MaintenanceTabProps) {
  const queryClient = useQueryClient();
  const { activeBuildOpsJob: storedJob, setActiveBuildOpsJob } =
    useVpmSessionStore();
  const activeBuildOpsJob =
    storedJob?.buildingId === buildingId ? storedJob.job : null;

  const { data: activeSession } = useActiveSession(buildingId);

  const effectiveSessionId = sessionId || activeSession?.id;

  const createSessionMutation = useMutation({
    mutationFn: (jobId: string) => {
      const snapshots = useExportListStore.getState().snapshotsForExport || [];

      return VirtualPMService.createSession({
        buildingId,
        buildOpsJobId: jobId,
        snapshots: snapshots.map((s) => ({
          equipmentId: s.equipmentId,
          vpmSnapshotId: s.id,
        })),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(
        VirtualPMQueryKeys.activeSession(buildingId),
      );
    },
  });

  if (isUnmapped) {
    return (
      <div className="flex h-full flex-col">
        <UnmappedView buildingId={buildingId} />
      </div>
    );
  }

  if (!effectiveSessionId && !activeBuildOpsJob) {
    return (
      <div className="flex flex-col gap-4 p-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
          Select BuildOps PM Job
        </h3>
        <JobList buildingId={buildingId} />
      </div>
    );
  }

  if (!effectiveSessionId && activeBuildOpsJob) {
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-3 border-b border-gray-100 p-4">
          <IconButton
            variant="outlined"
            className="border-0 bg-transparent shadow-none"
            onClick={() => setActiveBuildOpsJob(buildingId, null)}
          >
            <ChevronLeftIcon className="h-5 w-5 text-gray-400" />
          </IconButton>
          <div>
            <p className="m-0 text-base font-bold leading-tight text-gray-900">
              {activeBuildOpsJob.jobTypeName}
            </p>
            <p className="m-0 text-sm font-normal text-gray-500">Normal | PM</p>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-center justify-start pt-6">
          <div className="flex w-[280px] flex-col items-center gap-4 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <RocketIcon className="h-24 w-24" />
              </div>
              <p className="text-lg font-semibold leading-snug text-gray-700">
                Start a Virtual Inspection Session to view Tasks
              </p>
            </div>

            <Button
              isLoading={createSessionMutation.isLoading}
              className="w-auto"
              onClick={() => {
                createSessionMutation.mutate(activeBuildOpsJob.id);
              }}
            >
              <PlayIcon className="h-4 w-4 text-white" />
              Begin Virtual Inspection
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const formattedDueDate = dueDate
    ? DateTime.fromISO(dueDate).toFormat("MMM d, yyyy")
    : "June 30,2026";

  return (
    <div className="flex flex-col gap-4 p-4">
      <div>
        <h3 className="m-0 text-base font-bold text-gray-900">{jobName}</h3>
        {formattedDueDate ? (
          <p className="m-0 text-xs text-gray-500">
            Due Date: {formattedDueDate}
          </p>
        ) : null}
      </div>
      <EquipmentAccordion
        sessionId={effectiveSessionId ?? ""}
        equipment={equipment}
      />
    </div>
  );
}
