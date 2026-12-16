import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";

import { tasksKeys } from "@/core/factories/queryKeys.factory";
import { TasksService } from "../services/tasks.service";
import { refreshTasksGrid } from "../store/use-task-selection";

export function useUpdateTaskJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      jobId,
    }: {
      taskId: string;
      jobId: string;
      taskTitle: string;
      jobTitle: string;
    }) => TasksService.importTasks({ jobId, taskIds: [taskId] }),
    onSuccess: (_data, variables) => {
      toast.success(
        `" Task ${variables.taskTitle}" assigned to Job "${variables.jobTitle}"`,
      );
      queryClient.invalidateQueries(tasksKeys.list);
      refreshTasksGrid();
    },
    onError: async (error: unknown) => {
      let message = "Failed to update task's job";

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
