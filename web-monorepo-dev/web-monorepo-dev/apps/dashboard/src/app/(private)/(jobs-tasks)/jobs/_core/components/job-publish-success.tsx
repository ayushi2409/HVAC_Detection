import { Button, SendReportModal, TextButton, toast } from "@nclarity/ui";
import { CheckIcon } from "@nclarity/ui/icons";
import {
  ArrowDownTrayIcon,
  EyeIcon,
  PaperAirplaneIcon,
} from "@heroicons/react/24/outline";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import type { TaskListItem } from "@/app/(private)/(jobs-tasks)/tasks/_core/types/task-list";
import { JobsService } from "../services/jobs.service";
import { storePendingPublishSuccess } from "../store/use-job-publish-success-store";
import type { PublishJobResult } from "../types/job-list";
import { JobTasksList } from "./job-tasks-list";

type JobPublishSuccessProps = {
  result: PublishJobResult;
  tasks: TaskListItem[];
  isLoadingTasks: boolean;
  onClose: () => void;
};

export function JobPublishSuccess({
  result,
  tasks,
  isLoadingTasks,
  onClose,
}: JobPublishSuccessProps) {
  const router = useRouter();
  const toastId = useRef<string | number>("");
  const [isSendReportOpen, setIsSendReportOpen] = useState(false);

  const downloadMutation = useMutation({
    mutationFn: () => JobsService.downloadJobReport(result.job.id),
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

  const sendMutation = useMutation({
    mutationFn: (recipients: string[]) =>
      JobsService.createReportEmail(result.job.id, recipients),
    onSuccess: () => {
      toast.success("Report sent successfully");
      setIsSendReportOpen(false);
    },
    onError: () => {
      toast.error("Failed to send report");
    },
  });

  return (
    <div className="flex h-[calc(100vh_-_75px)] flex-col overflow-y-auto">
      <div className="flex min-h-full flex-col items-center justify-center px-6 py-8 text-center">
        <div className="shrink-0">
          <div className="mx-auto flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-green-500">
            <CheckIcon className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-gray-900">
            Job Published to BuildOps Successfully!
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            BuildOps Job ID: {result.buildOpsJobNumber ?? result.buildOpsJobId}
          </p>
        </div>
        <div className="mt-6 max-h-[40vh] w-full overflow-y-auto text-left">
          <JobTasksList readOnly tasks={tasks} isLoading={isLoadingTasks} />
        </div>
        <div className="mt-6 flex w-full shrink-0 flex-col items-center gap-3">
          <Button
            isFullWidth
            type="button"
            onClick={() => setIsSendReportOpen(true)}
          >
            <PaperAirplaneIcon className="h-4 w-4" />
            Send Report
          </Button>
          <Button
            isFullWidth
            type="button"
            variant="outlined"
            onClick={() => {
              storePendingPublishSuccess(result.job.id, { result, tasks });
              router.push(`/jobs/${result.job.id}/report`);
            }}
          >
            <EyeIcon className="h-4 w-4" />
            View Report
          </Button>
          <Button
            isFullWidth
            type="button"
            variant="outlined"
            isLoading={downloadMutation.isLoading}
            disabled={downloadMutation.isLoading}
            onClick={() => downloadMutation.mutate()}
          >
            <ArrowDownTrayIcon className="h-4 w-4" />
            Download Report
          </Button>
          <TextButton type="button" variant="outlined" onClick={onClose}>
            Close
          </TextButton>
        </div>
      </div>
      {isSendReportOpen ? (
        <SendReportModal
          isOpen={isSendReportOpen}
          isSending={sendMutation.isLoading}
          onSend={(recipients) => sendMutation.mutate(recipients)}
          onClose={() => setIsSendReportOpen(false)}
        />
      ) : null}
    </div>
  );
}
