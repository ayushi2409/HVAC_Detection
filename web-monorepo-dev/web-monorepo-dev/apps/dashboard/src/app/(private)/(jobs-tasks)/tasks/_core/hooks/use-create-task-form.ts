"use client";

import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { jobsKeys, tasksKeys } from "@/core/factories/queryKeys.factory";
import { useBuildingEquipmentCascade } from "../../../_core/hooks/use-building-equipment-cascade";
import { useBuildings } from "../../../_core/hooks/use-buildings";
import type {
  EntityBuilding,
  EntityEquipment,
} from "../../../_core/types/entities";
import { JobsService } from "../../../jobs/_core/services/jobs.service";
import { refreshJobsGrid } from "../../../jobs/_core/store/use-jobs-grid";
import {
  createTaskFormSchema,
  type CreateTaskFormValues,
} from "../schemas/create-task.schema";
import { TasksService } from "../services/tasks.service";
import { refreshTasksGrid } from "../store/use-task-selection";
import {
  TaskOrigin,
  type CreateTaskFormMode,
  type SavedTaskInfo,
} from "../types/create-task";
import { useCreateJobWithTask } from "./use-create-job-with-task";
import { useUpdateTask } from "./use-update-task";

function buildDefaultValues(params: CreateTaskFormMode): CreateTaskFormValues {
  if (params.mode === "locked") {
    return {
      title: params.title ?? "",
      buildingId: params.equipment.buildingId,
      equipmentId: params.equipment.equipmentId,
      description: params.description ?? "",
      jobId: params.jobId ?? "",
    };
  }

  return {
    title: "",
    buildingId: "",
    equipmentId: "",
    description: "",
    jobId: "",
  };
}

export function useCreateTaskForm(params: CreateTaskFormMode) {
  const { mode, onClose } = params;
  const isLocked = mode === "locked";
  const isEditing = isLocked && Boolean(params.taskId);
  const queryClient = useQueryClient();
  const [selectedJobId, setSelectedJobId] = useState(
    isLocked ? params.jobId ?? "" : "",
  );
  const [savedTask, setSavedTask] = useState<SavedTaskInfo | null>(null);
  const [isFinalizing, setIsFinalizing] = useState(false);

  const form = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskFormSchema),
    defaultValues: buildDefaultValues(params),
    mode: "onChange",
  });
  const { isDirty } = form.formState;

  const { data: openBuildings, isLoading: isLoadingOpenBuildings } =
    useBuildings();
  const {
    equipment: openEquipment,
    isLoadingEquipment: isLoadingOpenEquipment,
    isBuildingSelected: isOpenBuildingSelected,
  } = useBuildingEquipmentCascade(form, isLocked ? [] : openBuildings);

  const buildings: EntityBuilding[] = isLocked
    ? [
        {
          id: params.equipment.buildingId,
          name: params.equipment.buildingName,
          isMapped: true,
          siteMappingId: null,
        },
      ]
    : openBuildings;

  const equipment: EntityEquipment[] = isLocked
    ? [
        {
          id: params.equipment.equipmentId,
          name: params.equipment.equipmentName,
          isMapped: true,
        },
      ]
    : openEquipment;

  const isBuildingSelected = isLocked ? true : isOpenBuildingSelected;
  const isLoadingBuildings = isLocked ? false : isLoadingOpenBuildings;
  const isLoadingEquipment = isLocked ? false : isLoadingOpenEquipment;

  const resolveSavedTask = async (
    id: string,
    title: string,
    description: string | undefined,
    buildingId: string,
    equipmentId: string,
    jobId: string | undefined,
  ): Promise<SavedTaskInfo> => {
    const buildingName = buildings.find((b) => b.id === buildingId)?.name;
    const equipmentName = equipment.find((e) => e.id === equipmentId)?.name;

    let jobTitle: string | undefined;

    if (jobId) {
      try {
        const jobs = await JobsService.getJobs({
          equipmentId,
          status: "IN_DRAFT",
        });

        jobTitle = jobs.data.find((job) => job.id === jobId)?.title;
      } catch {
        jobTitle = undefined;
      }
    }

    return {
      id,
      title,
      description,
      buildingId,
      buildingName,
      equipmentId,
      equipmentName,
      jobId,
      jobTitle,
    };
  };

  const createTaskMutation = useMutation({
    mutationFn: TasksService.createTask,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(tasksKeys.list);
      refreshTasksGrid();
      if (variables.jobId) {
        queryClient.invalidateQueries(tasksKeys.byJob(variables.jobId));
        queryClient.invalidateQueries(jobsKeys.list);
        refreshJobsGrid();
      }
    },
    onError: async (error: unknown) => {
      let message = "Failed to create task";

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

  const updateTaskMutation = useUpdateTask();

  const {
    jobDetailsMode,
    setJobDetailsMode: setJobDetailsModeInternal,
    onEmbeddedJobChange,
    isJobDetailsValid,
    isActive: isCreateJobWithTaskActive,
    createJobWithTask,
    isSubmitting: isCreateJobWithTaskSubmitting,
  } = useCreateJobWithTask();

  const setJobDetailsMode: typeof setJobDetailsModeInternal = (nextMode) => {
    form.resetField("jobId");
    setSelectedJobId("");
    setJobDetailsModeInternal(nextMode);
  };

  const onSaveDraft = form.handleSubmit((values) => {
    if (isEditing) {
      const jobId = params.jobId;

      const showDraftSaved = async () => {
        setIsFinalizing(true);
        form.reset(values);

        try {
          setSavedTask(
            await resolveSavedTask(
              params.taskId!,
              values.title,
              values.description || undefined,
              values.buildingId,
              values.equipmentId,
              jobId,
            ),
          );
        } finally {
          setIsFinalizing(false);
        }
      };

      if (!isDirty) {
        showDraftSaved();

        return;
      }

      updateTaskMutation.mutate(
        {
          taskId: params.taskId!,
          payload: {
            title: values.title,
            description: values.description || undefined,
          },
          existingJobId: jobId,
        },
        { onSuccess: showDraftSaved },
      );

      return;
    }

    if (isCreateJobWithTaskActive) {
      createJobWithTask(
        {
          title: values.title,
          description: values.description || undefined,
          buildingId: values.buildingId,
          equipmentId: values.equipmentId,
        },
        {
          onSuccess: async (job, task) => {
            setIsFinalizing(true);
            toast.success("Job and task created");
            form.reset();

            try {
              setSavedTask(
                await resolveSavedTask(
                  task.id,
                  values.title,
                  values.description || undefined,
                  values.buildingId,
                  values.equipmentId,
                  job.id,
                ),
              );
            } finally {
              setIsFinalizing(false);
            }
          },
        },
      );

      return;
    }

    const jobId = isLocked ? params.jobId : values.jobId || undefined;

    createTaskMutation.mutate(
      {
        title: values.title,
        description: values.description || undefined,
        buildingId: values.buildingId,
        equipmentId: values.equipmentId,
        origin: isLocked ? params.origin : TaskOrigin.MANUAL,
        originId: isLocked ? params.originId : undefined,
        jobId,
      },
      {
        onSuccess: async (createdTask) => {
          setIsFinalizing(true);
          form.reset();

          try {
            setSavedTask(
              await resolveSavedTask(
                createdTask.id,
                values.title,
                values.description || undefined,
                values.buildingId,
                values.equipmentId,
                jobId,
              ),
            );
          } finally {
            setIsFinalizing(false);
          }
        },
      },
    );
  });

  const onJobReady = params.onJobReady;
  const onDraftSaved = params.mode === "open" ? params.onDraftSaved : undefined;

  const onCreateTask = form.handleSubmit((values) => {
    if (isEditing) {
      const jobId = params.jobId;

      const goToJobDetails = async () => {
        setIsFinalizing(true);
        form.reset(values);

        try {
          if (jobId) await onJobReady?.(jobId, values.equipmentId);
        } finally {
          setIsFinalizing(false);
          onClose();
        }
      };

      if (!isDirty) {
        goToJobDetails();

        return;
      }

      updateTaskMutation.mutate(
        {
          taskId: params.taskId!,
          payload: {
            title: values.title,
            description: values.description || undefined,
          },
          existingJobId: jobId,
        },
        {
          onSuccess: async () => {
            toast.success("Task updated");
            await goToJobDetails();
          },
        },
      );

      return;
    }

    if (isCreateJobWithTaskActive) {
      createJobWithTask(
        {
          title: values.title,
          description: values.description || undefined,
          buildingId: values.buildingId,
          equipmentId: values.equipmentId,
        },
        {
          onSuccess: async (job) => {
            setIsFinalizing(true);
            toast.success("Job and task created");
            form.reset();

            try {
              await onJobReady?.(job.id, job.equipmentId);
            } finally {
              setIsFinalizing(false);
              if (!onJobReady) onClose();
            }
          },
        },
      );

      return;
    }

    const jobId = isLocked ? params.jobId : values.jobId || undefined;

    createTaskMutation.mutate(
      {
        title: values.title,
        description: values.description || undefined,
        buildingId: values.buildingId,
        equipmentId: values.equipmentId,
        origin: isLocked ? params.origin : TaskOrigin.MANUAL,
        originId: isLocked ? params.originId : undefined,
        jobId,
      },
      {
        onSuccess: async () => {
          setIsFinalizing(true);
          toast.success("Task created");
          form.reset();

          try {
            if (jobId) await onJobReady?.(jobId, values.equipmentId);
          } finally {
            setIsFinalizing(false);
            if (!(jobId && onJobReady)) onClose();
          }
        },
      },
    );
  });

  const onCancel = () => {
    form.reset();
    onClose();
  };

  const onDismissSavedTask = () => {
    setSavedTask(null);
    onClose();
  };

  const onViewDrafts = () => {
    if (isEditing) {
      setSavedTask(null);

      return;
    }

    if (savedTask) onDraftSaved?.(savedTask);
    setSavedTask(null);
    onClose();
  };

  const isSubmitting =
    createTaskMutation.isLoading ||
    updateTaskMutation.isLoading ||
    isCreateJobWithTaskSubmitting ||
    isFinalizing;

  const canCreateTask =
    form.formState.isValid &&
    (isCreateJobWithTaskActive ? isJobDetailsValid : Boolean(selectedJobId));

  return {
    form,
    onSaveDraft,
    onCreateTask,
    canCreateTask,
    onCancel,
    isSubmitting,
    isValid: form.formState.isValid && isJobDetailsValid,
    buildings,
    isLoadingBuildings,
    equipment,
    isLoadingEquipment,
    isBuildingSelected,
    isLocked,
    isEditing,
    isJobLocked: isEditing || (isLocked && Boolean(params.jobId)),
    lockedJobTitle: isLocked ? params.jobTitle : undefined,
    jobDetailsMode,
    setJobDetailsMode,
    onEmbeddedJobChange,
    onJobIdChange: setSelectedJobId,
    savedTask,
    onDismissSavedTask,
    onViewDrafts,
  };
}
