import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { useRef, useState } from "react";

import { jobsKeys, tasksKeys } from "@/core/factories/queryKeys.factory";
import type { EmbeddedJobFormState } from "../../../jobs/_core/components/job-form";
import { JobsService } from "../../../jobs/_core/services/jobs.service";
import { refreshJobsGrid } from "../../../jobs/_core/store/use-jobs-grid";
import type {
  CreatedJob,
  CreatedJobWithTask,
} from "../../../jobs/_core/types/create-job";
import { refreshTasksGrid } from "../store/use-task-selection";

export type JobDetailsMode = "bundle" | "create";

export type CreateJobWithTaskValues = {
  title: string;
  description?: string;
  buildingId: string;
  equipmentId: string;
};

export function useCreateJobWithTask() {
  const queryClient = useQueryClient();

  const [jobDetailsMode, setJobDetailsMode] =
    useState<JobDetailsMode>("bundle");
  const [isNewJobValid, setIsNewJobValid] = useState(false);
  const embeddedJobRef = useRef<EmbeddedJobFormState | null>(null);

  const onEmbeddedJobChange = (state: EmbeddedJobFormState) => {
    embeddedJobRef.current = state;
    setIsNewJobValid(state.isValid);
  };

  const createJobWithTaskMutation = useMutation({
    mutationFn: JobsService.createJobWithTask,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries(tasksKeys.list);
      queryClient.invalidateQueries(jobsKeys.list);
      queryClient.invalidateQueries(
        jobsKeys.listForEquipment(variables.task.equipmentId, "IN_DRAFT"),
      );
      refreshTasksGrid();
      refreshJobsGrid();
      setJobDetailsMode("bundle");
      setIsNewJobValid(false);
      embeddedJobRef.current = null;
    },
    onError: async (error: unknown) => {
      let message = "Failed to create job and task";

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

  const createJobWithTask = (
    task: CreateJobWithTaskValues,
    options?: {
      onSuccess?: (job: CreatedJob, task: CreatedJobWithTask["task"]) => void;
    },
  ) => {
    const payload = embeddedJobRef.current?.getPayload();

    if (!payload) return;

    createJobWithTaskMutation.mutate(
      {
        job: {
          ...payload,
          buildingId: task.buildingId,
          equipmentId: task.equipmentId,
        },
        task: {
          title: task.title,
          description: task.description,
          buildingId: task.buildingId,
          equipmentId: task.equipmentId,
          origin: "MANUAL",
        },
      },
      {
        onSuccess: (data) => options?.onSuccess?.(data.job, data.task),
      },
    );
  };

  return {
    jobDetailsMode,
    setJobDetailsMode,
    onEmbeddedJobChange,
    isJobDetailsValid: jobDetailsMode === "bundle" ? true : isNewJobValid,
    isActive: jobDetailsMode === "create",
    createJobWithTask,
    isSubmitting: createJobWithTaskMutation.isLoading,
  };
}
