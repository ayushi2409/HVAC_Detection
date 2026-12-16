import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";
import type {
  CreateRepairTaskPayload,
  UpdateRepairTaskPayload,
} from "../types/vpm-session";

export function useRepairTaskMutations(
  sessionId: string,
  repairId: string,
  onSuccessCallback?: () => void,
) {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: VirtualPMQueryKeys.repair(sessionId, repairId),
    });
    queryClient.invalidateQueries({
      queryKey: VirtualPMQueryKeys.repairs(sessionId),
    });
  };

  const createTask = useMutation({
    mutationFn: (payload: CreateRepairTaskPayload) =>
      VirtualPMService.createRepairTask(sessionId, repairId, payload),
    onSuccess: () => {
      toast.success("Task created");
      invalidate();
      onSuccessCallback?.();
    },
    onError: () => {
      toast.error("Failed to create task");
    },
  });

  const updateTask = useMutation({
    mutationFn: ({
      taskId,
      payload,
    }: {
      taskId: string;
      payload: UpdateRepairTaskPayload;
    }) =>
      VirtualPMService.updateRepairTask(sessionId, repairId, taskId, payload),
    onSuccess: () => {
      toast.success("Task updated");
      invalidate();
      onSuccessCallback?.();
    },
    onError: () => {
      toast.error("Failed to update task");
    },
  });

  const deleteTask = useMutation({
    mutationFn: (taskId: string) =>
      VirtualPMService.deleteRepairTask(sessionId, repairId, taskId),
    onSuccess: () => {
      toast.success("Task deleted");
      invalidate();
      onSuccessCallback?.();
    },
    onError: () => {
      toast.error("Failed to delete task");
    },
  });

  return { createTask, updateTask, deleteTask };
}
