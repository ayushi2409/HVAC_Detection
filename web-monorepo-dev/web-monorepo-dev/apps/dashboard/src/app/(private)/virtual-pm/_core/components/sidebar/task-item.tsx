"use client";

import { Checkbox } from "@nclarity/ui";
import { cn } from "@nclarity/ui/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId } from "react";

import { VirtualPMQueryKeys } from "../../queries/queryKeys";
import { VirtualPMService } from "../../services/client";
import { VpmTask } from "./types";

type TaskItemProps = {
  task: VpmTask;
  sessionId: string;
  equipmentId: string;
  disabled?: boolean;
};

export function TaskItem({
  task,
  sessionId,
  equipmentId,
  disabled,
}: TaskItemProps) {
  const queryClient = useQueryClient();

  const { mutate: markComplete } = useMutation({
    mutationFn: (buildOpsTaskId: string) =>
      VirtualPMService.createTaskCompletion(sessionId, buildOpsTaskId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.tasks(sessionId, equipmentId),
      });
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.session(sessionId),
      });
    },
  });

  const { mutate: markIncomplete } = useMutation({
    mutationFn: (buildOpsTaskId: string) =>
      VirtualPMService.reopenTask(sessionId, buildOpsTaskId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.tasks(sessionId, equipmentId),
      });
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.session(sessionId),
      });
    },
  });

  const handleToggle = (isChecked: boolean) => {
    if (isChecked) {
      markComplete(task.id);
    } else {
      markIncomplete(task.id);
    }
  };

  const id = useId();
  const checkboxId = `vpm-task-${id}`;

  return (
    <div className="relative flex items-center justify-start space-x-2 py-1">
      <Checkbox
        id={checkboxId}
        checked={task.isCompleted}
        disabled={disabled}
        className={
          disabled
            ? "cursor-not-allowed border-gray-300 disabled:opacity-100 data-[state=checked]:border-gray-400 data-[state=checked]:bg-gray-400"
            : "cursor-pointer"
        }
        onCheckedChange={(checked) => handleToggle(checked as boolean)}
      />
      <label
        htmlFor={checkboxId}
        className={cn(
          "text-sm font-normal",
          disabled
            ? "cursor-not-allowed text-gray-600"
            : "cursor-pointer text-inherit",
        )}
      >
        {task.name}
      </label>
    </div>
  );
}
