"use client";

import {
  Button,
  Combobox,
  SelectField,
  SelectItem,
  Spinner,
  TextField,
  Textarea,
} from "@nclarity/ui";
import { useEffect } from "react";
import { Controller, FormProvider } from "react-hook-form";

import { WriteWithAiButton } from "../../../_core/components/write-with-ai";
import { useJobForm } from "../hooks/use-job-form";
import {
  JobInitialStatus,
  type EmbeddedJobPayload,
  type JobFormMode,
} from "../types/create-job";
import { buildJobPayload } from "../utils/build-job-payload";

// Reported whenever the embedded job form's validity changes. `getPayload`
// reads the form's *current* values on demand, so the caller (e.g. the
// create-task flow) can pull the job payload at the moment it submits
// instead of re-rendering on every keystroke.
export type EmbeddedJobFormState = {
  isValid: boolean;
  getPayload: () => EmbeddedJobPayload | null;
};

// `embedded` only ever applies to `mode: "create"` — the create-task flow
// never edits an existing job — but it's kept as an independent prop bundle
// so `useJobForm`/`JobFormMode` stay focused on create-vs-edit only.
export type JobFormProps = JobFormMode & {
  embedded?: boolean;
  lockedBuildingId?: string;
  lockedEquipmentId?: string;
  onEmbeddedChange?: (state: EmbeddedJobFormState) => void;
};

function catalogHelperText(
  isLoading: boolean,
  isEmpty: boolean,
  emptyMessage: string,
  errorMessage?: string,
) {
  if (isLoading) return "Loading...";
  if (isEmpty) return emptyMessage;

  return errorMessage;
}

function equipmentHelperText(
  isBuildingSelected: boolean,
  isLoading: boolean,
  errorMessage?: string,
) {
  if (!isBuildingSelected) return "Select a building first";
  if (isLoading) return "Loading...";

  return errorMessage;
}

function serviceAgreementHelperText(
  isBuildingSelected: boolean,
  isLoading: boolean,
  isEmpty: boolean,
  errorMessage?: string,
) {
  if (!isBuildingSelected) return "Select a building first";
  if (isLoading) return "Loading...";
  if (isEmpty) return "No service agreements configured for this account";

  return errorMessage;
}

export function JobForm({
  embedded = false,
  lockedBuildingId,
  lockedEquipmentId,
  onEmbeddedChange,
  ...mode
}: JobFormProps) {
  const {
    form,
    onSubmit,
    onCancel,
    isSubmitting,
    isValid,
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
  } = useJobForm(mode, embedded);

  const sortedDepartments = [...departments].sort((a, b) => {
    if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;

    return a.tagName.localeCompare(b.tagName, undefined, {
      sensitivity: "base",
    });
  });

  useEffect(() => {
    if (!embedded) return;

    form.setValue("buildingId", lockedBuildingId ?? "", {
      shouldValidate: true,
    });
    form.setValue("equipmentId", lockedEquipmentId ?? "", {
      shouldValidate: true,
    });
  }, [embedded, lockedBuildingId, lockedEquipmentId, form]);

  useEffect(() => {
    if (!embedded) return;

    onEmbeddedChange?.({
      isValid,
      getPayload: () =>
        buildJobPayload(form.getValues(), {
          departments,
          jobTypes,
          serviceAgreements,
        }),
    });
  }, [
    embedded,
    isValid,
    form,
    departments,
    jobTypes,
    serviceAgreements,
    onEmbeddedChange,
  ]);

  return (
    <FormProvider {...form}>
      <form
        noValidate
        className={
          embedded
            ? "flex flex-col gap-1"
            : "z-8 relative flex min-h-[calc(100vh_-_75px)] flex-col gap-1 p-3"
        }
        onSubmit={embedded ? undefined : onSubmit}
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
              label="Job Title"
              id="job-title"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              LabelProps={{
                htmlFor: "job-title",
                className:
                  "static mb-2 bg-transparent px-0 text-sm font-medium text-gray-700 !z-0 initial",
              }}
            />
          )}
        />

        {embedded ? null : (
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
                    disabled={isEditMode || isLoadingBuildings}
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
        )}
        {embedded || !isEditMode ? null : (
          <p className="-mt-1 mb-0 ml-1  text-xs text-blue-600">
            Building cannot be changed after the job is created
          </p>
        )}

        {embedded ? null : (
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
                isBuildingSelected,
                isLoadingEquipment,
                fieldState.error?.message,
              );
              const isEquipmentDisabled =
                isEditMode || !isBuildingSelected || isLoadingEquipment;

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
        )}
        {embedded || !isEditMode ? null : (
          <p className="-mt-1 mb-0 ml-1  text-xs text-blue-600">
            Equipment cannot be changed after the job is created
          </p>
        )}

        <Controller
          control={form.control}
          name="serviceAgreementId"
          render={({ field, fieldState }) => (
            <SelectField
              ref={field.ref}
              isFullWidth
              required
              className="!mt-2"
              margin="dense"
              label="Service Agreement ID"
              invalid={Boolean(fieldState.error)}
              name={field.name}
              value={field.value}
              disabled={
                !isBuildingSelected ||
                isLoadingServiceAgreements ||
                noServiceAgreementsAvailable
              }
              helperText={serviceAgreementHelperText(
                isBuildingSelected,
                isLoadingServiceAgreements,
                noServiceAgreementsAvailable,
                fieldState.error?.message,
              )}
              LabelProps={{
                className:
                  "static !m-0 bg-transparent px-0 text-sm font-medium text-gray-700",
              }}
              onValueChange={field.onChange}
            >
              {serviceAgreements
                .filter((agreement) => agreement.id)
                .map((agreement) => (
                  <SelectItem key={agreement.id} value={agreement.id}>
                    {agreement.agreementNumber}
                  </SelectItem>
                ))}
            </SelectField>
          )}
        />

        <Controller
          control={form.control}
          name="buildOpsJobTypeId"
          render={({ field, fieldState }) => {
            const jobTypeHelperText = catalogHelperText(
              isLoadingJobTypes,
              noJobTypesAvailable,
              "No job types configured for this account",
              fieldState.error?.message,
            );

            return (
              <div className="!mt-2 flex flex-col gap-1.5">
                <Combobox
                  isFullWidth
                  required
                  fieldLabel="Job Type"
                  label="Select an option..."
                  disabled={isLoadingJobTypes || noJobTypesAvailable}
                  value={field.value}
                  options={jobTypes
                    .filter((jobType) => jobType.id)
                    .map((jobType) => ({
                      value: jobType.id,
                      label: jobType.tagName,
                    }))}
                  onChange={field.onChange}
                />
                {jobTypeHelperText ? (
                  <span
                    className={`text-xs ${
                      fieldState.error ? "text-red-600" : "text-gray-500"
                    }`}
                  >
                    {jobTypeHelperText}
                  </span>
                ) : null}
              </div>
            );
          }}
        />

        <Controller
          control={form.control}
          name="requestedInitialStatus"
          render={({ field, fieldState }) => (
            <SelectField
              ref={field.ref}
              isFullWidth
              required
              className="!mt-2"
              margin="dense"
              label="Status on create"
              invalid={Boolean(fieldState.error)}
              name={field.name}
              value={field.value}
              helperText={fieldState.error?.message}
              LabelProps={{
                className:
                  "static -mb-2 bg-transparent px-0 text-sm font-medium text-gray-700",
              }}
              onValueChange={field.onChange}
            >
              <SelectItem value={JobInitialStatus.OPEN}>Open</SelectItem>
              <SelectItem value={JobInitialStatus.ON_HOLD}>On Hold</SelectItem>
            </SelectField>
          )}
        />
        <p className="-mt-1 mb-0 ml-1 text-xs text-blue-600">
          Status will be read-only after publishing job to BuildOps
        </p>

        <Controller
          control={form.control}
          name="buildOpsDepartmentId"
          render={({ field, fieldState }) => {
            const activeDepartments = sortedDepartments.filter(
              (department) => department.id && department.isActive,
            );
            const inactiveDepartments = sortedDepartments.filter(
              (department) => department.id && !department.isActive,
            );
            const departmentHelperText = catalogHelperText(
              isLoadingDepartments,
              noDepartmentsAvailable,
              "No departments configured for this account",
              fieldState.error?.message,
            );

            return (
              <div className="!mt-2 flex flex-col gap-1.5">
                <Combobox
                  isFullWidth
                  required
                  fieldLabel="Department"
                  label="Select an option..."
                  disabled={isLoadingDepartments || noDepartmentsAvailable}
                  value={field.value}
                  pinnedOptions={activeDepartments.map((department) => ({
                    value: department.id,
                    label: department.tagName,
                  }))}
                  options={inactiveDepartments.map((department) => ({
                    value: department.id,
                    label: `${department.tagName} (Inactive Department)`,
                    disabled: true,
                  }))}
                  onChange={field.onChange}
                />
                {departmentHelperText ? (
                  <span
                    className={`text-xs ${
                      fieldState.error ? "text-red-600" : "text-gray-500"
                    }`}
                  >
                    {departmentHelperText}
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
              label="Job Description"
              id="job-description"
              rows={6}
              margin="dense"
              className="m-0 text-sm"
              style={{ height: "140px" }}
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              labelTrailing={
                <WriteWithAiButton
                  mode="enhance"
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

        {embedded ? null : (
          <div className="mt-2 flex items-center justify-end gap-2 pb-2">
            <Button
              type="button"
              variant="secondary"
              disabled={isSubmitting}
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="filled"
              isLoading={isSubmitting}
              disabled={!isValid || isSubmitting}
            >
              {isEditMode ? "Save Changes" : "Create Job"}
            </Button>
          </div>
        )}
      </form>
    </FormProvider>
  );
}
