import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";

import { tasksKeys } from "@/core/factories/queryKeys.factory";
import {
  TasksService,
  type UpdateTaskPayload,
} from "../services/tasks.service";
import { refreshTasksGrid } from "../store/use-task-selection";

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      payload,
    }: {
      taskId: string;
      payload: UpdateTaskPayload;
      existingJobId?: string;
    }) => TasksService.updateTask(taskId, payload),
    onSuccess: (_data, variables) => {
      toast.success("Task updated");
      queryClient.invalidateQueries(tasksKeys.list);
      refreshTasksGrid();

      if (variables.existingJobId) {
        queryClient.invalidateQueries(tasksKeys.byJob(variables.existingJobId));
      }
    },
    onError: async (error: unknown) => {
      let message = "Failed to update task";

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
