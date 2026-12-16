"use client";

import { ClipboardDocumentListIcon } from "@heroicons/react/24/outline";
import { DateTime } from "luxon";

import { useBuildOpsJobs } from "../../queries/useBuildOpsJobs";
import { BuildOpsSiteNotFoundError } from "../../services/client";
import { useVpmSessionStore } from "../../store/vpm-session-store";
import type { BuildOpsJob } from "../../types/vpm-session";
import { BrokenLinkView } from "./broken-link-view";

interface JobListProps {
  buildingId: string;
}

export function JobList({ buildingId }: JobListProps) {
  const { setActiveBuildOpsJob, activeBuildOpsJob: storedJob } =
    useVpmSessionStore();
  const activeBuildOpsJob =
    storedJob?.buildingId === buildingId ? storedJob.job : null;

  const { data, isLoading, error } = useBuildOpsJobs(buildingId);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-20 w-full animate-pulse rounded-lg bg-gray-100"
          />
        ))}
      </div>
    );
  }

  if (error instanceof BuildOpsSiteNotFoundError) {
    return <BrokenLinkView buildingId={buildingId} />;
  }

  if (error || !data) {
    return (
      <div className="p-4 text-sm text-red-500">
        Error loading BuildOps jobs
      </div>
    );
  }

  if (data.status === "WARMING") {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-4 text-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-purple-600" />
        <p className="m-0 text-sm text-gray-500">
          Preparing maintenance data for this building&hellip;
        </p>
      </div>
    );
  }

  const jobs = data.data;

  if (jobs.length === 0) {
    return (
      <div className="p-4 text-center text-sm text-gray-500">
        No PM jobs found for this building
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {jobs?.map((job: BuildOpsJob) => {
        const isSelected = activeBuildOpsJob?.id === job.id;
        const formattedDueDate = job.dueDate
          ? DateTime.fromISO(job.dueDate).toFormat("MMM d, yyyy")
          : "N/A";

        return (
          <div
            key={job.id}
            role="button"
            tabIndex={0}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border border-solid p-3 transition-colors ${
              isSelected
                ? "border-purple-600 bg-white shadow-sm ring-1 ring-purple-600"
                : "border-gray-100 bg-white hover:bg-gray-100"
            }`}
            onClick={() => setActiveBuildOpsJob(buildingId, job)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActiveBuildOpsJob(buildingId, job);
              }
            }}
          >
            <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm">
              <ClipboardDocumentListIcon className="h-6 w-6 text-gray-500" />
            </div>

            <div className="flex flex-1 flex-col items-start gap-0.5 pt-0.5 text-left">
              <span className="text-base font-semibold leading-tight text-gray-900">
                {job.jobTypeName || "Unknown Job Type"}
              </span>
              <span className="text-sm font-normal text-gray-500">
                Due Date: {formattedDueDate}
              </span>
              <span className="text-sm font-normal text-gray-500">
                Status: {job.status}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
