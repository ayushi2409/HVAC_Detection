import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";

import { tasksKeys } from "@/core/factories/queryKeys.factory";
import { TasksService } from "../services/tasks.service";
import { refreshTasksGrid } from "../store/use-task-selection";
import type { TaskListItem } from "../types/task-list";

export function useRemoveTaskFromJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (task: TaskListItem) =>
      TasksService.removeTasksFromJob({ taskIds: [task.id] }),
    onSuccess: (data, task) => {
      queryClient.invalidateQueries(tasksKeys.list);
      refreshTasksGrid();

      if (task.job?.id) {
        queryClient.invalidateQueries(tasksKeys.byJob(task.job.id));
      }

      if (data.removedTaskIds.includes(task.id)) {
        toast.success("Task removed from job");
      } else {
        toast.error(
          "Task could not be removed from job — the job is no longer in draft",
        );
      }
    },
    onError: async (error: unknown) => {
      let message = "Failed to remove task from job";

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
