import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";

import { tasksKeys } from "@/core/factories/queryKeys.factory";
import { TasksService } from "../services/tasks.service";
import { refreshTasksGrid } from "../store/use-task-selection";
import type { TaskListItem } from "../types/task-list";

export function useDeleteTasks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tasks: TaskListItem[]) =>
      TasksService.deleteTasks({ taskIds: tasks.map((task) => task.id) }),
    onSuccess: (data, tasks) => {
      queryClient.invalidateQueries(tasksKeys.list);
      refreshTasksGrid();

      const jobIds = new Set(
        tasks.map((task) => task.job?.id).filter((id): id is string => !!id),
      );

      jobIds.forEach((jobId) => {
        queryClient.invalidateQueries(tasksKeys.byJob(jobId));
      });

      const deletedCount = data.deletedTaskIds.length;
      const skippedCount = data.skippedTaskIds.length;
      const totalCount = tasks.length;

      if (skippedCount === 0) {
        toast.success(
          deletedCount === 1 ? "Task deleted" : `${deletedCount} tasks deleted`,
        );

        return;
      }

      if (deletedCount === 0) {
        toast.error(
          skippedCount === 1
            ? "Failed to delete the selected task because its job has already been published."
            : `Failed to delete all ${totalCount} selected tasks because their jobs have already been published.`,
        );

        return;
      }

      toast.warning(
        `${deletedCount} of ${totalCount} tasks deleted. ${skippedCount} could not be deleted because ${
          skippedCount === 1 ? "its job has" : "their jobs have"
        } already been published.`,
      );
    },
    onError: async (error: unknown) => {
      let message = "Failed to delete task";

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
