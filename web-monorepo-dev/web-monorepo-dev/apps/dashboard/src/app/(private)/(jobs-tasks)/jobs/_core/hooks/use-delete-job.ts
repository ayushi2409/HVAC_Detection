import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";

import { jobsKeys, tasksKeys } from "@/core/factories/queryKeys.factory";
import { refreshTasksGrid } from "../../../tasks/_core/store/use-task-selection";
import { JobsService } from "../services/jobs.service";
import { refreshJobsGrid } from "../store/use-jobs-grid";

export function useDeleteJob(jobId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (deleteAssignedTasks: boolean) =>
      JobsService.deleteJob(jobId, deleteAssignedTasks),
    onSuccess: (result) => {
      queryClient.invalidateQueries(jobsKeys.list);
      queryClient.invalidateQueries(jobsKeys.detail(jobId));
      queryClient.invalidateQueries(tasksKeys.byJob(jobId));
      refreshJobsGrid();

      if (result.tasksAction === "deleted") {
        queryClient.invalidateQueries(tasksKeys.list);
        refreshTasksGrid();
      }

      toast.success("Job deleted");
    },
    onError: async (error: unknown) => {
      let message = "Failed to delete job";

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
}
