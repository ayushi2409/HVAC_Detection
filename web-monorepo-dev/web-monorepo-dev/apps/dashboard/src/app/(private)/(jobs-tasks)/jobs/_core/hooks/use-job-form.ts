"use client";

import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { jobsKeys } from "@/core/factories/queryKeys.factory";
import { useBuildingEquipmentCascade } from "../../../_core/hooks/use-building-equipment-cascade";
import { useBuildings } from "../../../_core/hooks/use-buildings";
import { jobFormSchema, type JobFormValues } from "../schemas/job-form.schema";
import { JobsService } from "../services/jobs.service";
import { refreshJobsGrid } from "../store/use-jobs-grid";
import {
  JobInitialStatus,
  JobTypeCategory,
  type CreateJobPayload,
  type JobFormMode,
} from "../types/create-job";
import { buildJobPayload } from "../utils/build-job-payload";
import { useDepartments } from "./use-departments";
import { useJobTypes } from "./use-job-types";
import { useServiceAgreements } from "./use-service-agreements";

async function extractErrorMessage(
  error: unknown,
  fallback: string,
): Promise<string> {
  try {
    if (error instanceof HTTPError) {
      const body = await error.response.json();

      if (body?.message) return body.message;
    } else if (error instanceof Error) {
      return error.message;
    }
  } catch {
    if (error instanceof Error) return error.message;
  }

  return fallback;
}

function buildDefaultValues(params: JobFormMode): JobFormValues {
  if (params.mode === "edit") {
    const { job } = params;

    return {
      title: job.title,
      buildingId: job.buildingId,
      equipmentId: job.equipmentId,
      serviceAgreementId: job.serviceAgreement?.id ?? "",
      buildOpsJobTypeId: job.jobType?.id ?? "",
      requestedInitialStatus: job.requestedInitialStatus,
      buildOpsDepartmentId: job.department?.id ?? "",
      description: job.description ?? "",
    };
  }

  return {
    title: "",
    buildingId: "",
    equipmentId: "",
    serviceAgreementId: "",
    buildOpsJobTypeId: "",
    requestedInitialStatus: JobInitialStatus.OPEN,
    buildOpsDepartmentId: "",
    description: "",
  };
}

export function useJobForm(params: JobFormMode, embedded = false) {
  const { mode, onClose } = params;
  const isEditMode = mode === "edit";
  const job = params.mode === "edit" ? params.job : undefined;
  const jobId = job?.id;
  const queryClient = useQueryClient();
  const form = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: buildDefaultValues(params),
    mode: "onChange",
  });

  // react-hook-form only consumes `defaultValues` once, at mount — without
  // this, a save (or any other update to the underlying job, e.g. a
  // background refetch) leaves the form showing stale values if this
  // instance isn't remounted before the user reopens it. `job` only changes
  // reference when its content actually changes (React Query's structural
  // sharing), so this only resets on real data changes.
  useEffect(() => {
    if (!job) return;

    form.reset(buildDefaultValues({ mode: "edit", job, onClose }));
  }, [form, job, onClose]);

  const { data: buildings, isLoading: isLoadingBuildings } = useBuildings();
  const { equipment, isLoadingEquipment, isBuildingSelected } =
    useBuildingEquipmentCascade(form, buildings, { skipReset: embedded });

  const { data: jobTypes = [], isLoading: isLoadingJobTypes } = useJobTypes(
    JobTypeCategory.JOB,
  );
  const noJobTypesAvailable = jobTypes.length === 0;

  // Read directly off the form rather than `selectedBuilding` (which
  // requires the buildings/site-mappings list to have loaded and matched)
  // so this works immediately in edit mode, before that list resolves, and
  // regardless of whether the building field is disabled/locked.
  const watchedBuildingId = form.watch("buildingId");
  const { data: serviceAgreements, isLoading: isLoadingServiceAgreements } =
    useServiceAgreements(watchedBuildingId);
  const noServiceAgreementsAvailable = serviceAgreements.length === 0;

  const { data: departments, isLoading: isLoadingDepartments } =
    useDepartments();
  const noDepartmentsAvailable = departments.length === 0;

  const createJobMutation = useMutation({
    mutationFn: JobsService.createJob,
    onSuccess: async (createdJob) => {
      toast.success("Job created");
      queryClient.invalidateQueries(jobsKeys.list);
      refreshJobsGrid();
      form.reset();

      try {
        if (params.mode === "create") {
          await params.onCreated?.(createdJob);
        }
      } finally {
        onClose();
      }
    },
    onError: async (error: unknown) => {
      toast.error(await extractErrorMessage(error, "Failed to create job"));
    },
  });

  const editJobMutation = useMutation({
    mutationFn: (payload: CreateJobPayload) =>
      JobsService.editJob(jobId!, payload),
    onSuccess: (updatedJob) => {
      toast.success("Job updated");
      queryClient.invalidateQueries(jobsKeys.list);
      queryClient.setQueryData(jobsKeys.detail(jobId!), updatedJob);
      refreshJobsGrid();
      onClose();
    },
    onError: async (error: unknown) => {
      toast.error(await extractErrorMessage(error, "Failed to update job"));
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    const jobPayload = buildJobPayload(values, {
      departments,
      jobTypes,
      serviceAgreements,
    });

    if (!jobPayload) {
      toast.error(
        "Please select a valid department, job type, and service agreement.",
      );

      return;
    }

    const payload: CreateJobPayload = {
      ...jobPayload,
      buildingId: values.buildingId,
      equipmentId: values.equipmentId,
    };

    if (isEditMode) {
      editJobMutation.mutate(payload);
    } else {
      createJobMutation.mutate(payload);
    }
  });

  const onCancel = () => {
    form.reset();
    onClose();
  };

  return {
    form,
    onSubmit,
    onCancel,
    isSubmitting: isEditMode
      ? editJobMutation.isLoading
      : createJobMutation.isLoading,
    isValid: form.formState.isValid,
    buildings,
    isLoadingBuildings,
    equipment,
    isLoadingEquipment,
    isBuildingSelected,
    jobTypes,
    noJobTypesAvailable,
    isLoadingJobTypes,
    serviceAgreements,
    noServiceAgreementsAvailable,
    isLoadingServiceAgreements,
    departments,
    noDepartmentsAvailable,
    isLoadingDepartments,
    isEditMode,
  };
}
