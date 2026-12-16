import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";

import { tasksKeys } from "@/core/factories/queryKeys.factory";
import { TasksService } from "../services/tasks.service";

export function useImportTasks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      jobId,
      taskIds,
    }: {
      jobId: string;
      taskIds: string[];
      equipmentId: string;
    }) => TasksService.importTasks({ jobId, taskIds }),
    onSuccess: (result, { jobId, equipmentId }) => {
      toast.success(`${result.importedTasks.length} task(s) imported`);
      queryClient.invalidateQueries(tasksKeys.byJob(jobId));
      queryClient.invalidateQueries(tasksKeys.byEquipment(equipmentId));
    },
    onError: async (error: unknown) => {
      let message = "Failed to import tasks";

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
