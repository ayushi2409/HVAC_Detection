"use client";

import {
  Button,
  Combobox,
  Spinner,
  TextButton,
  TextField,
  Textarea,
} from "@nclarity/ui";
import { useEffect } from "react";
import { Controller, FormProvider } from "react-hook-form";

import { WriteWithAiButton } from "../../../_core/components/write-with-ai";
import { useCreateTaskForm } from "../hooks/use-create-task-form";
import type { CreateTaskFormMode } from "../types/create-task";
import { JobDetailsSection } from "./job-details-section";
import { TaskDraftSuccess } from "./task-draft-success";

export type CreateTaskFormProps = CreateTaskFormMode & {
  onBusyChange?: (isBusy: boolean) => void;
};

function equipmentHelperText(
  showSelectBuildingFirst: boolean,
  isLoading: boolean,
  errorMessage?: string,
) {
  if (showSelectBuildingFirst) return "Select a building first";
  if (isLoading) return "Loading...";

  return errorMessage;
}

export function CreateTaskForm(props: CreateTaskFormProps) {
  const { mode, onBusyChange } = props;

  // Chart-originated tasks can generate a description from the telemetry
  // point they came from ("Write With AI"). Everything else (a fully open
  // task, or a locked task from a MANUAL/FROM_INSIGHT origin) has no
  // telemetry to draw from, so the same button instead rewrites whatever
  // description text is already there ("Enhance With AI").
  let writeWithAiMode: "write" | "enhance" = "enhance";
  let telemetryId: string | undefined;
  let telemetryTimestamp: string | undefined;

  if (mode === "locked") {
    const { origin, originId, originTimestamp } = props;

    if (origin === "FROM_CHART") {
      writeWithAiMode = "write";
      telemetryId = originId;
      telemetryTimestamp = originTimestamp;
    }
  }

  const {
    form,
    onSaveDraft,
    onCreateTask,
    canCreateTask,
    onCancel,
    isSubmitting,
    isValid,
    buildings,
    isLoadingBuildings,
    equipment,
    isLoadingEquipment,
    isBuildingSelected,
    isLocked,
    isEditing,
    isJobLocked,
    lockedJobTitle,
    jobDetailsMode,
    setJobDetailsMode,
    onEmbeddedJobChange,
    onJobIdChange,
    savedTask,
    onDismissSavedTask,
    onViewDrafts,
  } = useCreateTaskForm(props);

  useEffect(() => {
    onBusyChange?.(isSubmitting);
  }, [isSubmitting, onBusyChange]);

  if (savedTask) {
    return (
      <TaskDraftSuccess
        task={savedTask}
        onViewDrafts={onViewDrafts}
        onClose={onDismissSavedTask}
      />
    );
  }

  return (
    <FormProvider {...form}>
      <form
        noValidate
        className="z-8 relative flex min-h-[calc(100vh_-_96px)] flex-col gap-1 p-3"
        onSubmit={onSaveDraft}
      >
        {isSubmitting ? (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/50 backdrop-blur-sm">
            <Spinner />
            <p className="m-0 text-sm font-medium text-gray-700">Saving...</p>
          </div>
        ) : null}
        <Controller
          control={form.control}
          name="title"
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              isFullWidth
              required
              margin="dense"
              className="!pt-0"
              inputClassName="px-4 py-3"
              label="Task Title"
              id="task-title"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              LabelProps={{
                htmlFor: "task-title",
                className:
                  "static mb-2 bg-transparent px-0 text-sm font-medium text-gray-700 !z-0 initial",
              }}
            />
          )}
        />

        <Controller
          control={form.control}
          name="buildingId"
          render={({ field, fieldState }) => {
            const mappedBuildings = buildings.filter(
              (building) => building.id && building.isMapped,
            );
            const unmappedBuildings = buildings.filter(
              (building) => building.id && !building.isMapped,
            );
            const buildingHelperText = isLoadingBuildings
              ? "Loading..."
              : fieldState.error?.message;

            return (
              <div className="!mt-2 flex flex-col gap-1.5">
                <Combobox
                  isFullWidth
                  required
                  fieldLabel="Select Building"
                  label="Select an option..."
                  disabled={isLocked || isLoadingBuildings}
                  value={field.value}
                  pinnedOptions={mappedBuildings.map((building) => ({
                    value: building.id,
                    label: building.name,
                  }))}
                  options={unmappedBuildings.map((building) => ({
                    value: building.id,
                    label: `${building.name} (not mapped to BuildOps)`,
                    disabled: true,
                  }))}
                  onChange={field.onChange}
                />
                {buildingHelperText ? (
                  <span
                    className={`text-xs ${
                      fieldState.error ? "text-red-600" : "text-gray-500"
                    }`}
                  >
                    {buildingHelperText}
                  </span>
                ) : null}
              </div>
            );
          }}
        />

        <Controller
          control={form.control}
          name="equipmentId"
          render={({ field, fieldState }) => {
            const mappedEquipment = equipment.filter(
              (item) => item.id && item.isMapped,
            );
            const unmappedEquipment = equipment.filter(
              (item) => item.id && !item.isMapped,
            );
            const equipmentHelperTextValue = equipmentHelperText(
              !isLocked && !isBuildingSelected,
              isLoadingEquipment,
              fieldState.error?.message,
            );
            const isEquipmentDisabled =
              isLocked || !isBuildingSelected || isLoadingEquipment;

            return (
              <div className="!mt-2 flex flex-col gap-1.5">
                <Combobox
                  isFullWidth
                  required
                  fieldLabel="Select Equipment"
                  label="Select an option..."
                  disabled={isEquipmentDisabled}
                  value={field.value}
                  pinnedOptions={mappedEquipment.map((item) => ({
                    value: item.id,
                    label: item.name,
                  }))}
                  options={unmappedEquipment.map((item) => ({
                    value: item.id,
                    label: `${item.name} (not mapped to BuildOps)`,
                    disabled: true,
                  }))}
                  onChange={field.onChange}
                />
                {equipmentHelperTextValue ? (
                  <span
                    className={`text-xs ${
                      fieldState.error ? "text-red-600" : "text-gray-500"
                    }`}
                  >
                    {equipmentHelperTextValue}
                  </span>
                ) : null}
              </div>
            );
          }}
        />

        <Controller
          control={form.control}
          name="description"
          render={({ field, fieldState }) => (
            <Textarea
              {...field}
              isFullWidth
              label="Task Description"
              id="task-description"
              rows={6}
              margin="dense"
              className="m-0 text-sm"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              labelTrailing={
                <WriteWithAiButton
                  mode={writeWithAiMode}
                  telemetryId={telemetryId}
                  timestamp={telemetryTimestamp}
                  description={field.value}
                  onGenerated={(description) =>
                    form.setValue("description", description, {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }
                />
              }
              LabelProps={{
                className:
                  "static mb-1 bg-transparent px-0 text-sm font-medium text-gray-700",
              }}
            />
          )}
        />

        <JobDetailsSection
          mode={jobDetailsMode}
          isLocked={isJobLocked}
          lockedJobTitle={lockedJobTitle}
          onModeChange={setJobDetailsMode}
          onEmbeddedJobChange={onEmbeddedJobChange}
          onJobIdChange={onJobIdChange}
        />

        <hr className="mt-auto border-gray-200" />
        <div className="flex h-10 w-full items-center justify-end gap-2 border-t border-gray-300 pb-4 pt-8">
          <TextButton
            type="button"
            variant="outlined"
            disabled={isSubmitting}
            size="small"
            onClick={onCancel}
          >
            Cancel
          </TextButton>
          <Button
            type="submit"
            variant="secondary"
            isLoading={isSubmitting}
            disabled={!isValid || isSubmitting}
            size="small"
          >
            Save Draft
          </Button>
          <Button
            type="button"
            variant="filled"
            size="small"
            isLoading={isSubmitting}
            disabled={!canCreateTask || isSubmitting}
            onClick={onCreateTask}
          >
            {isEditing ? "Save & Publish Task" : "Create & Publish Task"}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
