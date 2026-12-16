"use client";

import { TaskItem } from "./task-item";
import { VpmTask } from "./types";

type TaskChecklistProps = {
  sessionId: string;
  equipmentId: string;
  tasks: VpmTask[];
  viewingSnapshotId: string | undefined;
  sessionSnapshotId: string | undefined;
};

export function TaskChecklist({
  sessionId,
  equipmentId,
  tasks,
  viewingSnapshotId,
  sessionSnapshotId,
}: TaskChecklistProps) {
  const isOnInUseSnapshot =
    !!viewingSnapshotId && viewingSnapshotId === sessionSnapshotId;

  let warningMessage: string | null = null;

  if (!sessionSnapshotId) {
    warningMessage = "Select a snapshot to check-off tasks";
  } else if (!isOnInUseSnapshot) {
    warningMessage = "Go to selected snapshot to check-off tasks";
  }

  return (
    <div className="space-y-1 px-4 py-2">
      {warningMessage ? (
        <p className="m-0 mb-1 text-sm font-medium text-red-600">
          {warningMessage}
        </p>
      ) : null}
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          sessionId={sessionId}
          equipmentId={equipmentId}
          disabled={!isOnInUseSnapshot}
        />
      ))}
    </div>
  );
}
