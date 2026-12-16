"use client";

import { SelectField, SelectItem } from "@nclarity/ui";
import { Controller, useFormContext } from "react-hook-form";

import { useJobsForEquipment } from "../hooks/use-jobs-for-equipment";
import type { CreateTaskFormValues } from "../schemas/create-task.schema";

export type BundleExistingJobFieldsProps = {
  equipmentId: string;
  locked?: boolean;
  lockedJobTitle?: string;
  onJobIdChange?: (jobId: string) => void;
};

function getHelperText(isEquipmentSelected: boolean, noJobsAvailable: boolean) {
  if (!isEquipmentSelected) return "Select equipment first";
  if (noJobsAvailable) return "No jobs in draft for this equipment";

  return "Only jobs for this equipment can be selected.";
}

export function BundleExistingJobFields({
  equipmentId,
  locked = false,
  lockedJobTitle,
  onJobIdChange,
}: BundleExistingJobFieldsProps) {
  const { control } = useFormContext<CreateTaskFormValues>();
  const isEquipmentSelected = Boolean(equipmentId);
  const { data: jobs, isLoading: isLoadingJobs } = useJobsForEquipment(
    locked ? undefined : equipmentId || undefined,
  );
  const noJobsAvailable =
    !locked && isEquipmentSelected && !isLoadingJobs && jobs.length === 0;

  return (
    <Controller
      control={control}
      name="jobId"
      render={({ field, fieldState }) => {
        let items = jobs;

        if (locked) {
          items = field.value
            ? [{ id: field.value, title: lockedJobTitle ?? "", jobType: null }]
            : [];
        }

        return (
          <SelectField
            ref={field.ref}
            isFullWidth
            className="!mt-2"
            margin="dense"
            label="Select an existing Job from drafts"
            invalid={Boolean(fieldState.error)}
            disabled={locked || !isEquipmentSelected || noJobsAvailable}
            name={field.name}
            value={field.value}
            helperText={getHelperText(isEquipmentSelected, noJobsAvailable)}
            LabelProps={{
              className:
                "static !m-0 bg-transparent px-0 text-sm font-medium text-gray-700",
            }}
            onValueChange={(value) => {
              field.onChange(value);
              onJobIdChange?.(value);
            }}
          >
            {items
              .filter((job) => job.id)
              .map((job) => (
                <SelectItem key={job.id} value={job.id}>
                  {job.title}
                </SelectItem>
              ))}
          </SelectField>
        );
      }}
    />
  );
}
