"use client";

import { useState } from "react";

import { useAssetMappingGuard } from "@/app/(private)/(jobs-tasks)/_core/hooks/use-asset-mapping-guard";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import { AgChartData } from "../utils/buildAgSeries";

/** Wires up the "Create Task from here" chart-menu flow: feature flag gating, the
 * clicked point's state, and the toast shown when the point is outside the
 * per-minute (raw) timeframe and has no telemetry id to attach the task to. */
export function useCreateTaskFromChartPoint(equipmentId: string) {
  const isJobsTasksEnabled = useFeatureFlag("jobs_tasks_enablement", false);
  const [taskPoint, setTaskPoint] = useState<AgChartData | null>(null);
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const { checkAndRun, isChecking } = useAssetMappingGuard();

  return {
    taskPoint,
    isCheckingAssetMapping: isChecking,
    closeTaskSheet: () => setTaskPoint(null),
    onCreateTaskFromPoint: isJobsTasksEnabled
      ? (datum: AgChartData) =>
          checkAndRun(equipmentId, () => setTaskPoint(datum))
      : undefined,
    onCreateTaskBlocked: () =>
      setFeedbackMessagesState({
        open: true,
        variant: "warning",
        message: "You can only create a task from the per-minute timeframe.",
      }),
  };
}
