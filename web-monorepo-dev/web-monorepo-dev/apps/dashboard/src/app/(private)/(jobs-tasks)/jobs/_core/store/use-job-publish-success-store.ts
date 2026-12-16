import { create } from "zustand";

import type { TaskListItem } from "@/app/(private)/(jobs-tasks)/tasks/_core/types/task-list";
import type { PublishJobResult } from "../types/job-list";

type PendingPublishSuccess = {
  result: PublishJobResult;
  tasks: TaskListItem[];
};

type JobPublishSuccessStore = {
  pending: Record<string, PendingPublishSuccess>;
};

export const useJobPublishSuccessStore = create<JobPublishSuccessStore>()(
  () => ({ pending: {} }),
);

export function storePendingPublishSuccess(
  jobId: string,
  payload: PendingPublishSuccess,
): void {
  useJobPublishSuccessStore.setState((state) => ({
    pending: { ...state.pending, [jobId]: payload },
  }));
}

export function peekPendingPublishSuccess(
  jobId: string,
): PendingPublishSuccess | null {
  return useJobPublishSuccessStore.getState().pending[jobId] ?? null;
}

export function takePendingPublishSuccess(
  jobId: string,
): PendingPublishSuccess | null {
  const pending = useJobPublishSuccessStore.getState().pending[jobId];

  if (!pending) return null;

  useJobPublishSuccessStore.setState((state) => {
    const next = { ...state.pending };

    delete next[jobId];

    return { pending: next };
  });

  return pending;
}
