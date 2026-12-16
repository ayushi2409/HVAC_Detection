"use client";

import { Button, SheetPanel, TextButton, toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { Fragment, useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { jobsKeys, tasksKeys } from "@/core/factories/queryKeys.factory";
import { JobDetailsSheet } from "../../../jobs/_core/components/job-details-sheet";
import type { EmbeddedJobFormState } from "../../../jobs/_core/components/job-form";
import { JobsService } from "../../../jobs/_core/services/jobs.service";
import { refreshJobsGrid } from "../../../jobs/_core/store/use-jobs-grid";
import type { JobListItem } from "../../../jobs/_core/types/job-list";
import { getEquipmentName } from "../../../jobs/_core/utils/equipment";
import type { CreateTaskFormValues } from "../schemas/create-task.schema";
import { TasksService } from "../services/tasks.service";
import {
  clearTaskSelection,
  refreshTasksGrid,
} from "../store/use-task-selection";
import type { TaskListItem } from "../types/task-list";
import { JobDetailsSection, type JobDetailsMode } from "./job-details-section";

export type BundleTasksPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedTasks: TaskListItem[];
};

async function getErrorMessage(error: unknown, fallback: string) {
  try {
    if (error instanceof HTTPError) {
      const body = await error.response.json();

      if (body?.message) return body.message as string;
    } else if (error instanceof Error) {
      return error.message;
    }
  } catch {
    if (error instanceof Error) return error.message;
  }

  return fallback;
}

export function BundleTasksPanel({
  open,
  onOpenChange,
  selectedTasks,
}: BundleTasksPanelProps) {
  const queryClient = useQueryClient();
  const buildingId = selectedTasks[0]?.building.id ?? "";
  const equipmentId = selectedTasks[0]?.equipment.id ?? "";

  const form = useForm<CreateTaskFormValues>({
    defaultValues: {
      title: "",
      description: "",
      buildingId,
      equipmentId,
      jobId: "",
    },
  });

  const [mode, setMode] = useState<JobDetailsMode>("bundle");
  const [isNewJobValid, setIsNewJobValid] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [jobForDetails, setJobForDetails] = useState<JobListItem | null>(null);
  const embeddedJobRef = useRef<EmbeddedJobFormState | null>(null);

  const onEmbeddedJobChange = (state: EmbeddedJobFormState) => {
    embeddedJobRef.current = state;
    setIsNewJobValid(state.isValid);
  };

  useEffect(() => {
    if (!open) return;

    form.reset({
      title: "",
      description: "",
      buildingId,
      equipmentId,
      jobId: "",
    });
    setMode("bundle");
    setIsNewJobValid(false);
    setSelectedJobId("");
    embeddedJobRef.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, buildingId, equipmentId]);

  const onBundleSuccess = async (jobId: string) => {
    queryClient.invalidateQueries(tasksKeys.list);
    queryClient.invalidateQueries(jobsKeys.list);
    queryClient.invalidateQueries(
      jobsKeys.listForEquipment(equipmentId, "IN_DRAFT"),
    );
    refreshTasksGrid();
    refreshJobsGrid();
    toast.success(`${selectedTasks.length} task(s) bundled into the job`);
    onOpenChange(false);
    clearTaskSelection();

    const jobs = await JobsService.getJobs({ equipmentId, status: "IN_DRAFT" });
    const job = jobs.data.find((item) => item.id === jobId) ?? null;

    if (job) setJobForDetails(job);
  };

  const attachToJobMutation = useMutation({
    mutationFn: (jobId: string) =>
      TasksService.importTasks({
        jobId,
        taskIds: selectedTasks.map((task) => task.id),
      }),
    onSuccess: (_result, jobId) => onBundleSuccess(jobId),
    onError: async (error: unknown) => {
      toast.error(await getErrorMessage(error, "Failed to bundle tasks"));
    },
  });

  const createJobMutation = useMutation({
    mutationFn: async () => {
      const payload = embeddedJobRef.current?.getPayload();

      if (!payload) throw new Error("Job details are incomplete");

      return JobsService.createJob({
        ...payload,
        buildingId,
        equipmentId,
        taskIds: selectedTasks.map((task) => task.id),
      });
    },
    onSuccess: (createdJob) => onBundleSuccess(createdJob.id),
    onError: async (error: unknown) => {
      toast.error(
        await getErrorMessage(error, "Failed to create job and bundle tasks"),
      );
    },
  });

  const isSubmitting =
    attachToJobMutation.isLoading || createJobMutation.isLoading;
  const canSubmit = mode === "bundle" ? Boolean(selectedJobId) : isNewJobValid;

  const handleBundle = () => {
    if (mode === "bundle") {
      if (selectedJobId) attachToJobMutation.mutate(selectedJobId);
    } else {
      createJobMutation.mutate();
    }
  };

  const Tasksummary = [
    getEquipmentName(
      selectedTasks[0]?.equipment ?? { id: "", profile: null, device: null },
    ),
    selectedTasks[0]?.building.name,
    `${selectedTasks.length} task${selectedTasks.length === 1 ? "" : "s"}`,
  ].join(" | ");

  return (
    <Fragment>
      {open ? (
        <SheetPanel
          open={open}
          title="Bundle Selected Tasks"
          subtitle={Tasksummary}
          onOpenChange={onOpenChange}
        >
          <div className="flex h-[calc(100vh_-_75px)] flex-col">
            <FormProvider {...form}>
              <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
                <JobDetailsSection
                  mode={mode}
                  onModeChange={setMode}
                  onEmbeddedJobChange={onEmbeddedJobChange}
                  onJobIdChange={setSelectedJobId}
                />

                <div className="mt-auto flex h-10 w-full items-center justify-end gap-2 border-t border-gray-300 pb-4 pt-8">
                  <TextButton
                    type="button"
                    variant="outlined"
                    size="small"
                    disabled={isSubmitting}
                    onClick={() => onOpenChange(false)}
                  >
                    Cancel
                  </TextButton>
                  <Button
                    size="small"
                    isLoading={isSubmitting}
                    disabled={!canSubmit || isSubmitting}
                    onClick={handleBundle}
                  >
                    Bundle Tasks
                  </Button>
                </div>
              </div>
            </FormProvider>
          </div>
        </SheetPanel>
      ) : null}
      <JobDetailsSheet
        job={jobForDetails}
        onOpenChange={(isOpen) => {
          if (!isOpen) setJobForDetails(null);
        }}
      />
    </Fragment>
  );
}
