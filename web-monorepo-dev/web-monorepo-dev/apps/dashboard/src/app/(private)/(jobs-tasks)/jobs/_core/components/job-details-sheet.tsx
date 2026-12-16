"use client";

import {
  Button,
  IconButton,
  SheetPanel,
  Spinner,
  TextButton,
} from "@nclarity/ui";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";
import { ArrowDownTrayIcon, PlusIcon } from "@heroicons/react/24/solid";
import { Fragment, useEffect, useState } from "react";

import { CreateTaskSheet } from "@/app/(private)/(jobs-tasks)/tasks/_core/components/create-task-sheet";
import { TaskConfirmModal } from "@/app/(private)/(jobs-tasks)/tasks/_core/components/task-confirm-modal";
import type { TaskListItem } from "@/app/(private)/(jobs-tasks)/tasks/_core/types/task-list";
import { useGetTasksByJobQuery } from "@/core/queries/tasks.queries";
import { useDeleteJob } from "../hooks/use-delete-job";
import { useImportTasksView } from "../hooks/use-import-tasks-view";
import { usePublishJob } from "../hooks/use-publish-job";
import { takePendingPublishSuccess } from "../store/use-job-publish-success-store";
import type { JobListItem, PublishJobResult } from "../types/job-list";
import { getEquipmentName } from "../utils/equipment";
import { DeleteJobModal } from "./delete-job-modal";
import { EditJobSheet } from "./edit-job-sheet";
import { ImportTasksPanel } from "./import-tasks-panel";
import { JobDetailsHeader } from "./job-details-header";
import { JobPublishSuccess } from "./job-publish-success";
import { JobPublishedDetails } from "./job-published-details";
import { JobTasksList } from "./job-tasks-list";
import { TaskDetailsHeader } from "./task-details-header";

export function useJobDetailsPanel(
  job: JobListItem | null,
  onOpenChange: (open: boolean) => void,
  sheetContentElement: HTMLDivElement | null,
) {
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [justPublished, setJustPublished] = useState<PublishJobResult | null>(
    null,
  );
  const [viewingTask, setViewingTask] = useState<TaskListItem | null>(null);
  const [publishedTasks, setPublishedTasks] = useState<TaskListItem[]>([]);
  const tasksQuery = useGetTasksByJobQuery(job?.id ?? "", job?.status, {
    enabled: !!job,
  });
  const publishJob = usePublishJob(job?.id ?? "");
  const deleteJob = useDeleteJob(job?.id ?? "");

  useEffect(() => {
    if (!job) {
      setJustPublished(null);
      setPublishedTasks([]);

      return;
    }

    const pending = takePendingPublishSuccess(job.id);

    if (pending) {
      setJustPublished(pending.result);
      setPublishedTasks(pending.tasks);

      return;
    }

    setJustPublished(null);
    setViewingTask(null);
    setPublishedTasks([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job?.id]);

  const {
    isImporting,
    openImportView,
    closeImportView,
    tasks: unassignedTasks,
    isLoadingTasks: isLoadingUnassignedTasks,
    selectedTaskIds,
    toggleTaskSelection,
    handleImport,
    isImportPending,
  } = useImportTasksView(job);

  function renderSheetHeader() {
    if (viewingTask) return <TaskDetailsHeader task={viewingTask} />;

    if (job) return <JobDetailsHeader job={job} />;

    return null;
  }

  // viewingTask only exists on a published job, isImporting only on a draft
  // job, so at most one sub-view is ever open at a time — whichever it is,
  // this closes it and returns to the sheet's default view.
  function closeActiveSubView() {
    if (viewingTask) return () => setViewingTask(null);

    if (isImporting) return closeImportView;

    return undefined;
  }

  function renderSheetBody() {
    if (justPublished) {
      return (
        <JobPublishSuccess
          result={justPublished}
          tasks={publishedTasks}
          isLoadingTasks={false}
          onClose={() => {
            setJustPublished(null);
            onOpenChange(false);
          }}
        />
      );
    }

    if (publishJob.isLoading) {
      return (
        <div className="flex h-[calc(100vh_-_75px)] items-center justify-center">
          <Spinner />
        </div>
      );
    }

    return (
      <div className="flex h-[calc(100vh_-_75px)] flex-col">
        {renderSheetHeader()}
        {isImporting && job ? (
          <ImportTasksPanel
            job={job}
            tasks={unassignedTasks}
            isLoadingTasks={isLoadingUnassignedTasks}
            selectedTaskIds={selectedTaskIds}
            isImportPending={isImportPending}
            onToggleTask={toggleTaskSelection}
            onCancel={closeImportView}
            onImport={handleImport}
          />
        ) : (
          <Fragment>
            <div className="flex-1 overflow-y-auto">
              {job && job.status !== "IN_DRAFT" ? (
                <JobPublishedDetails
                  job={job}
                  tasks={tasksQuery.data?.data ?? []}
                  isLoadingTasks={tasksQuery.isLoading}
                  menuContainer={sheetContentElement}
                  viewingTask={viewingTask}
                  onViewTask={setViewingTask}
                />
              ) : (
                <Fragment>
                  <JobTasksList
                    tasks={tasksQuery.data?.data ?? []}
                    isLoading={tasksQuery.isLoading}
                    menuContainer={sheetContentElement}
                  />
                  <div className="flex flex-col items-center gap-3 px-6 pb-5">
                    <Button
                      isFullWidth
                      type="button"
                      variant="outlined"
                      className="border-brand-500/50 border-1 border-dashed shadow-none"
                      onClick={() => setIsCreateTaskOpen(true)}
                    >
                      <PlusIcon className="h-4 w-4" />
                      Create Task
                    </Button>
                    <TextButton
                      type="button"
                      variant="outlined"
                      size="small"
                      onClick={openImportView}
                    >
                      <ArrowDownTrayIcon className="h-4 w-4" />
                      Import from Drafts
                    </TextButton>
                  </div>
                </Fragment>
              )}
            </div>
            {job?.status === "IN_DRAFT" ? (
              <div className="flex items-center justify-end gap-2 border-0 border-t border-solid border-gray-200 px-4 py-3">
                <TextButton
                  type="button"
                  variant="outlined"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </TextButton>
                <Button
                  type="button"
                  disabled={(tasksQuery.data?.data.length ?? 0) === 0}
                  onClick={() => setIsPublishOpen(true)}
                >
                  Publish to BuildOps
                </Button>
              </div>
            ) : null}
          </Fragment>
        )}
      </div>
    );
  }

  const titleAction =
    job?.status === "IN_DRAFT" && !justPublished ? (
      <div className="flex items-center gap-2">
        <IconButton
          aria-label="Delete job"
          variant="outlined"
          className="h-7 w-7 border-0 p-0 shadow-none"
          onClick={() => setIsDeleteOpen(true)}
        >
          <TrashIcon className="h-5 w-5 text-gray-900" />
        </IconButton>
        <IconButton
          aria-label="Edit job"
          variant="outlined"
          className="h-7 w-7 border-0 p-0 shadow-none"
          onClick={() => setIsEditOpen(true)}
        >
          <PencilSquareIcon className="h-5 w-5 text-gray-900" />
        </IconButton>
      </div>
    ) : null;

  const overlays = (
    <Fragment>
      <EditJobSheet
        jobId={job?.id ?? null}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
      <TaskConfirmModal
        variant="publish"
        isOpen={isPublishOpen}
        isLoading={publishJob.isLoading}
        onClose={() => setIsPublishOpen(false)}
        onConfirm={() => {
          setIsPublishOpen(false);
          publishJob.mutate(undefined, {
            onSuccess: (result) => {
              setPublishedTasks(tasksQuery.data?.data ?? []);
              setJustPublished(result);
            },
          });
        }}
      />
      <DeleteJobModal
        isOpen={isDeleteOpen}
        isLoading={deleteJob.isLoading}
        taskCount={tasksQuery.data?.data.length ?? job?._count.tasks ?? 0}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={(deleteAssignedTasks) => {
          deleteJob.mutate(deleteAssignedTasks, {
            onSuccess: () => {
              setIsDeleteOpen(false);
              onOpenChange(false);
            },
          });
        }}
      />
    </Fragment>
  );

  return {
    title: viewingTask?.title ?? job?.title ?? "",
    titleAction,
    onBack: closeActiveSubView(),
    body: renderSheetBody(),
    overlays,
    isCreateTaskOpen,
    onCreateTaskOpenChange: setIsCreateTaskOpen,
  };
}

type JobDetailsSheetProps = {
  job: JobListItem | null;
  onOpenChange: (open: boolean) => void;
};

export function JobDetailsSheet({ job, onOpenChange }: JobDetailsSheetProps) {
  const [sheetContentElement, setSheetContentElement] =
    useState<HTMLDivElement | null>(null);
  const {
    title,
    titleAction,
    onBack,
    body,
    overlays,
    isCreateTaskOpen,
    onCreateTaskOpenChange,
  } = useJobDetailsPanel(job, onOpenChange, sheetContentElement);

  return (
    <SheetPanel
      hideTitleBorder
      open={!!job}
      title={title}
      titleAction={titleAction}
      onOpenChange={onOpenChange}
      onBack={onBack}
      onContentRef={setSheetContentElement}
    >
      {body}
      {overlays}
      {job ? (
        <CreateTaskSheet
          mode="locked"
          open={isCreateTaskOpen}
          origin="MANUAL"
          jobId={job.id}
          jobTitle={job.title}
          equipment={{
            buildingId: job.building.id,
            buildingName: job.building.name,
            equipmentId: job.equipment.id,
            equipmentName: getEquipmentName(job.equipment),
          }}
          onOpenChange={onCreateTaskOpenChange}
        />
      ) : null}
    </SheetPanel>
  );
}
