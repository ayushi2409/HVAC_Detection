import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";

import { jobsKeys, tasksKeys } from "@/core/factories/queryKeys.factory";
import { refreshTasksGrid } from "../../../tasks/_core/store/use-task-selection";
import { JobsService } from "../services/jobs.service";
import { refreshJobsGrid } from "../store/use-jobs-grid";

export function usePublishJob(jobId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => JobsService.publishJob(jobId),
    onSuccess: (result) => {
      queryClient.invalidateQueries(jobsKeys.detail(jobId));
      queryClient.invalidateQueries(jobsKeys.list);
      queryClient.invalidateQueries(tasksKeys.byJob(jobId));
      queryClient.invalidateQueries(tasksKeys.list);
      refreshJobsGrid();
      refreshTasksGrid();

      const failedTasks = result.tasks.filter(
        (task) => task.status === "FAILED",
      );

      if (failedTasks.length > 0) {
        toast.error(
          `Job published, but ${
            failedTasks.length
          } task(s) failed: ${failedTasks
            .map((task) => task.title)
            .join(", ")}`,
        );
      } else {
        toast.success("Job published to BuildOps");
      }
    },
    onError: async (error: unknown) => {
      let message = "Failed to publish job";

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
