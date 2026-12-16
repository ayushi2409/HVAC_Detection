"use client";

import { ToggleGroup, ToggleGroupItem } from "@nclarity/ui";
import { useFormContext } from "react-hook-form";

import {
  JobForm,
  type EmbeddedJobFormState,
} from "../../../jobs/_core/components/job-form";
import type { CreateTaskFormValues } from "../schemas/create-task.schema";
import { BundleExistingJobFields } from "./bundle-existing-job-fields";

export type JobDetailsMode = "bundle" | "create";

export type JobDetailsSectionProps = {
  mode: JobDetailsMode;
  isLocked?: boolean;
  lockedJobTitle?: string;
  onModeChange: (mode: JobDetailsMode) => void;
  onEmbeddedJobChange: (state: EmbeddedJobFormState) => void;
  onJobIdChange?: (jobId: string) => void;
};

export function JobDetailsSection({
  mode,
  isLocked = false,
  lockedJobTitle,
  onModeChange,
  onEmbeddedJobChange,
  onJobIdChange,
}: JobDetailsSectionProps) {
  const { watch } = useFormContext<CreateTaskFormValues>();
  const buildingId = watch("buildingId");
  const equipmentId = watch("equipmentId");

  return (
    <div className="!mt-2 flex flex-col gap-2 pb-4">
      <span className="text-sm font-medium text-gray-700">Job Details</span>
      {isLocked ? null : (
        <ToggleGroup
          type="single"
          appearance="segmented"
          className="w-full"
          value={mode}
          onValueChange={(value) =>
            value && onModeChange(value as JobDetailsMode)
          }
        >
          <ToggleGroupItem
            value="bundle"
            size="sm"
            appearance="segmented"
            className="!p-0"
          >
            Bundle with existing job
          </ToggleGroupItem>
          <ToggleGroupItem
            value="create"
            size="sm"
            appearance="segmented"
            className="!p-0"
          >
            Create new job
          </ToggleGroupItem>
        </ToggleGroup>
      )}

      {isLocked || mode === "bundle" ? (
        <BundleExistingJobFields
          equipmentId={equipmentId}
          locked={isLocked}
          lockedJobTitle={lockedJobTitle}
          onJobIdChange={onJobIdChange}
        />
      ) : (
        <JobForm
          embedded
          mode="create"
          lockedBuildingId={buildingId}
          lockedEquipmentId={equipmentId}
          onClose={() => undefined}
          onEmbeddedChange={onEmbeddedJobChange}
        />
      )}
    </div>
  );
}
