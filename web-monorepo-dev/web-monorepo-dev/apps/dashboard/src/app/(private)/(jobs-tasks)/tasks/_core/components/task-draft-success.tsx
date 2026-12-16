import { Button, TextButton } from "@nclarity/ui";
import { CheckIcon, ClipboardDocumentIcon } from "@nclarity/ui/icons";

import type { SavedTaskInfo } from "../types/create-task";

type TaskDraftSuccessProps = {
  task: SavedTaskInfo;
  onViewDrafts: () => void;
  onClose: () => void;
};

export function TaskDraftSuccess({
  task,
  onViewDrafts,
  onClose,
}: TaskDraftSuccessProps) {
  return (
    <div className="h-[calc(100vh_-_75px)] overflow-y-auto px-6 py-8 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500">
        <CheckIcon className="h-8 w-8 text-white" />
      </div>
      <h2 className="mt-4 text-lg font-bold text-gray-900">
        Task Saved in Drafts.
      </h2>
      <p className="mt-1 text-sm text-gray-600">
        You can publish the tasks from drafts later.
      </p>
      <div className="mt-6 px-4 text-left">
        <div className="flex gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-md">
          <div className="flex shrink-0 items-start pt-2">
            <ClipboardDocumentIcon className="h-6 w-6 text-gray-500" />
          </div>
          <div className="flex flex-1 flex-col gap-0.5">
            <span className="text-sm font-medium text-gray-700">
              {task.title}
            </span>
            {[task.buildingName, task.equipmentName, task.jobTitle]
              .filter(Boolean)
              .join(" | ") ? (
              <span className="text-xs text-gray-500">
                {[task.buildingName, task.equipmentName, task.jobTitle]
                  .filter(Boolean)
                  .join(" | ")}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-col items-center gap-3 px-4">
        <Button
          isFullWidth
          type="button"
          variant="outlined"
          className="border-gray-700 text-gray-700"
          onClick={onViewDrafts}
        >
          View Task Drafts
        </Button>
        <TextButton
          type="button"
          variant="outlined"
          className="text-gray-700"
          onClick={onClose}
        >
          Close
        </TextButton>
      </div>
    </div>
  );
}
