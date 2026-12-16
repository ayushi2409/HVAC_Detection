"use client";

import {
  Button,
  SelectField,
  SelectItem,
  TextField,
  Textarea,
} from "@nclarity/ui";
import { Controller, FormProvider } from "react-hook-form";

import { useRepairForm } from "../../../../hooks/use-repair-form";
import { RepairFormDirtySubscriber } from "../repair-form-dirty-subscriber";
import { LlmDescriptionButton } from "../shared/llm-description-button";
import { PanelHeader } from "../shared/panel-header";

type EquipmentItem = {
  id: string;
  name: string;
};

type RepairFormProps = {
  sessionId: string;
  equipment: EquipmentItem[];
};

export function RepairForm({ sessionId, equipment }: RepairFormProps) {
  const {
    form,
    onSubmit,
    onCancel,
    isEditing,
    isSubmitting,
    subtitle,
    equipmentName,
    currentEquipmentAlreadyHasRepair,
    departments,
    noDepartmentsAvailable,
    jobTypes,
    noJobTypesAvailable,
    serviceAgreements,
    isLoadingAgreements,
    jobServiceAgreementId,
  } = useRepairForm(sessionId, equipment);

  return (
    <FormProvider {...form}>
      <div className="flex flex-col">
        <RepairFormDirtySubscriber />
        <PanelHeader
          title={isEditing ? "Edit Repair Job" : "Create Repair Job"}
          subtitle={subtitle}
          onBack={onCancel}
        />

        <form
          noValidate
          className="flex flex-col gap-2 p-4"
          onSubmit={onSubmit}
        >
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
                label="Repair Title"
                id="repair-title"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                LabelProps={{
                  htmlFor: "repair-title",
                  className:
                    "static mb-2 bg-transparent px-0 text-sm font-medium text-gray-700",
                }}
              />
            )}
          />

          <Controller
            control={form.control}
            name="equipmentId"
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                isFullWidth
                disabled
                readOnly
                margin="dense"
                className="!pt-0 !opacity-100"
                label="Equipment"
                value={equipmentName}
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                inputClassName="text-gray-700 cursor-not-allowed"
                LabelProps={{
                  className:
                    "static mb-2 bg-transparent px-0 text-sm font-medium text-gray-700",
                }}
              />
            )}
          />

          {currentEquipmentAlreadyHasRepair ? (
            <p className="-mt-2 text-xs text-red-500">
              This equipment already has a repair job
            </p>
          ) : null}

          {jobServiceAgreementId ? (
            <TextField
              isFullWidth
              disabled
              readOnly
              margin="dense"
              className="!pt-0 !opacity-100"
              label="Service Agreement Id"
              value={jobServiceAgreementId}
              inputClassName="text-gray-700 cursor-not-allowed"
              LabelProps={{
                className:
                  "static mb-2 bg-transparent px-0 text-sm font-medium text-gray-700",
              }}
            />
          ) : (
            <Controller
              control={form.control}
              name="serviceAgreementId"
              render={({ field, fieldState }) => {
                let agreementHelperText: string | undefined;

                if (isLoadingAgreements) {
                  agreementHelperText = "Loading...";
                } else if (serviceAgreements.length === 0) {
                  agreementHelperText = "No service agreements found";
                } else {
                  agreementHelperText = fieldState.error?.message;
                }

                return (
                  <SelectField
                    ref={field.ref}
                    isFullWidth
                    required
                    className="m-0 !mt-2"
                    margin="dense"
                    label="Service Agreement Id"
                    invalid={Boolean(fieldState.error)}
                    disabled={isLoadingAgreements}
                    name={field.name}
                    value={field.value}
                    helperText={agreementHelperText}
                    LabelProps={{
                      className:
                        "static !m-0 bg-transparent px-0 text-sm font-medium text-gray-700",
                    }}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                  >
                    {serviceAgreements.map((agreement) => (
                      <SelectItem key={agreement.id} value={agreement.id}>
                        {agreement.agreementNumber}
                      </SelectItem>
                    ))}
                  </SelectField>
                );
              }}
            />
          )}

          <Controller
            control={form.control}
            name="buildOpsDepartmentId"
            render={({ field, fieldState }) => (
              <SelectField
                ref={field.ref}
                isFullWidth
                required
                className="m-0 !mt-2"
                margin="dense"
                label="Department"
                invalid={Boolean(fieldState.error)}
                disabled={noDepartmentsAvailable}
                name={field.name}
                value={field.value}
                helperText={
                  noDepartmentsAvailable
                    ? "No departments configured for this session"
                    : fieldState.error?.message
                }
                LabelProps={{
                  className:
                    "static -mb-2 bg-transparent px-0 text-sm font-medium text-gray-700",
                }}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
              >
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.tagName}
                  </SelectItem>
                ))}
              </SelectField>
            )}
          />

          <Controller
            control={form.control}
            name="jobTypeId"
            render={({ field, fieldState }) => (
              <SelectField
                ref={field.ref}
                isFullWidth
                required
                className="m-0 !mt-2"
                margin="dense"
                label="Job Type"
                invalid={Boolean(fieldState.error)}
                disabled={noJobTypesAvailable}
                name={field.name}
                value={field.value}
                helperText={
                  noJobTypesAvailable
                    ? "No job types configured for this account"
                    : fieldState.error?.message
                }
                LabelProps={{
                  className:
                    "static -mb-2 bg-transparent px-0 text-sm font-medium text-gray-700",
                }}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
              >
                {jobTypes.map((jobType) => (
                  <SelectItem key={jobType.id} value={jobType.id}>
                    {jobType.tagName}
                  </SelectItem>
                ))}
              </SelectField>
            )}
          />

          <Controller
            control={form.control}
            name="description"
            render={({ field, fieldState }) => (
              <Textarea
                {...field}
                label="Description"
                id="repair-description"
                rows={5}
                margin="dense"
                className="m-0 text-sm [field-sizing:content]"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                labelTrailing={
                  <LlmDescriptionButton
                    sessionId={sessionId}
                    title={form.watch("title")}
                    equipmentId={form.watch("equipmentId")}
                    flagIds={[]}
                    description={form.watch("description") ?? ""}
                    onSuccess={(text: string) =>
                      form.setValue("description", text)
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

          <div className="flex items-center justify-between gap-2">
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
              disabled={
                (!isEditing && currentEquipmentAlreadyHasRepair) ||
                noDepartmentsAvailable ||
                noJobTypesAvailable
              }
            >
              {isEditing ? "Update Repair" : "Create Repair"}
            </Button>
          </div>
        </form>
      </div>
    </FormProvider>
  );
}
