import { Button, IconButton, toast } from "@nclarity/ui";
import {
  ArrowDownTrayIcon,
  ChevronLeftIcon,
  ExclamationCircleIcon,
  PaperAirplaneIcon,
} from "@heroicons/react/24/outline";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Fragment, useRef, useState } from "react";

import { VirtualPMService } from "../../services/client";
import {
  PublishSessionResult,
  VpmSessionDetail,
} from "../../types/vpm-session";
import { SendReportModal } from "./send-report-modal";

interface AcknowledgmentViewProps {
  buildingId: string;
  sessionId: string;
  sessionData?: VpmSessionDetail;
  publishResult: PublishSessionResult | null;
  onRetry?: () => void;
}

export function AcknowledgmentView({
  buildingId,
  sessionId,
  sessionData,
  publishResult,
  onRetry,
}: AcknowledgmentViewProps) {
  const router = useRouter();
  const toastId = useRef<string | number>("");
  const [isSendReportOpen, setIsSendReportOpen] = useState(false);

  const hasFailures = (publishResult?.failed.length ?? 0) > 0;

  const downloadMutation = useMutation({
    mutationFn: () => VirtualPMService.downloadReport(sessionId),
    onMutate: () => {
      toastId.current = toast.loading("Generating report...");
    },
    onSuccess: () => {
      toast.success("Report downloaded successfully", { id: toastId.current });
    },
    onError: () => {
      toast.error("Failed to download report", { id: toastId.current });
    },
  });
  const hasSuccesses = (publishResult?.succeeded.length ?? 0) > 0;

  let title = "Published to BuildOps Successfully!";
  let message = "Your virtual report is ready to download or share";

  if (hasFailures) {
    title = hasSuccesses ? "Partial Success" : "Failed to Publish";
    message = "Some repairs could not be published to BuildOps.";
  }

  return (
    <Fragment>
      <div className="-mx-4 -mt-4 flex flex-row items-center justify-between bg-white p-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex items-center gap-4">
          <IconButton
            variant="outlined"
            className="rounded-lg border-2 border-solid border-gray-300"
            onClick={() => router.push(`/virtual-pm/${buildingId}`)}
          >
            <ChevronLeftIcon className="h-6 w-6 text-black" />
          </IconButton>
          <h1 className="m-0 p-0 text-xl font-bold text-gray-900">
            Acknowledgment
          </h1>
        </div>
      </div>

      <main className="flex min-h-[calc(100vh-140px)] w-full items-center justify-center bg-gray-50 p-8">
        <div className="w-full max-w-2xl rounded-2xl border border-gray-100 bg-white p-12 text-center shadow-sm">
          {!hasFailures ? (
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-500">
              <svg
                className="h-10 w-10 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          ) : (
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-500">
              <ExclamationCircleIcon className="h-10 w-10 text-white" />
            </div>
          )}

          <h2 className="mt-8 text-2xl font-bold text-gray-900">{title}</h2>
          <p className="mt-2 text-gray-600">{message}</p>

          {/* Succeeded Repairs */}
          {publishResult?.succeeded && publishResult.succeeded.length > 0 ? (
            <div className="mt-8 text-left">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
                Published Successfully
              </h3>
              <div className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-100">
                {publishResult.succeeded.map((r) => (
                  <div
                    key={r.repairId}
                    className="flex items-center justify-between p-4"
                  >
                    <span className="font-medium text-gray-900">
                      {r.equipmentName}: BuildOps Job {r.buildOpsJobNumber}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Failed Repairs */}
          {publishResult?.failed && publishResult.failed.length > 0 ? (
            <div className="mt-8 text-left">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-red-500">
                Failed to Publish
              </h3>
              <div className="mt-2 divide-y divide-gray-100 rounded-xl border border-red-100 bg-red-50">
                {publishResult.failed.map((r) => (
                  <div key={r.repairId} className="flex flex-col p-4">
                    <span className="font-medium text-red-900">
                      {r.equipmentName}
                    </span>
                    <span className="text-xs text-red-600">{r.error}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-6 text-left">
            <h3 className="text-lg font-bold text-blue-900">Session Summary</h3>
            <ul className="mt-4 space-y-2 text-blue-800">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                {sessionData?.summary.equipmentCount || 0}{" "}
                {(sessionData?.summary.equipmentCount || 0) === 1
                  ? "Unit"
                  : "Units"}{" "}
                Inspected
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                {sessionData?.summary.tasksCompleted || 0} BuildOps Tasks
                Completed
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                {sessionData?.summary.flaggedIssuesCount || 0} Issues Flagged
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                {sessionData?.summary.repairsCreated || 0} Repairs Created
              </li>
            </ul>
          </div>

          <div className="mt-10 flex flex-col gap-4">
            <div className="flex items-center justify-center gap-4">
              {!hasFailures ? (
                <Button
                  variant="outlined"
                  disabled={!sessionId || downloadMutation.isLoading}
                  onClick={() => downloadMutation.mutate()}
                >
                  <ArrowDownTrayIcon className="h-5 w-5" />
                  {downloadMutation.isLoading
                    ? "Downloading..."
                    : "Download Report"}
                </Button>
              ) : null}
              {!hasFailures ? (
                <Button onClick={() => setIsSendReportOpen(true)}>
                  <PaperAirplaneIcon className="h-5 w-5" />
                  Send Report
                </Button>
              ) : (
                <Button
                  className="w-full max-w-xs bg-orange-600 hover:bg-orange-700"
                  onClick={onRetry}
                >
                  Retry Failed
                </Button>
              )}
            </div>

            <Button
              variant="outlined"
              size="small"
              className="border-none text-xs font-light"
              onClick={() => router.push(`/virtual-pm/${buildingId}`)}
            >
              Go Back to Virtual Dashboard
            </Button>
          </div>
        </div>
      </main>
      {isSendReportOpen ? (
        <SendReportModal
          isOpen={isSendReportOpen}
          sessionId={sessionId}
          onClose={() => setIsSendReportOpen(false)}
        />
      ) : null}
    </Fragment>
  );
}
