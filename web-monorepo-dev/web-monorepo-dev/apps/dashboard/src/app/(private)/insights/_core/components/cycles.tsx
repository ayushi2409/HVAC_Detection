"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import {
  LabeledSectionNext,
  SelectField,
  SelectItem,
  TextButton,
  TextField,
} from "@nclarity/ui";
import {
  FrequencyDurationType,
  FrequencyOperator,
} from "@nclarityai/contracts";
import { Controller, useFormContext } from "react-hook-form";

import { RuleCreationValidationSchema } from "@/app/(private)/insights/_core/validations";

export function CyclesForm() {
  const form = useFormContext<RuleCreationValidationSchema>();
  const isCyclesFormDisabled = form.watch("frequency") === null;
  const removeCycleVisible = form.watch("frequency") !== null;

  if (isCyclesFormDisabled) {
    return null;
  }

  return (
    <LabeledSectionNext label="...and occurs at least">
      <div className="grid grid-cols-12 items-center gap-2">
        <div className="col-span-12 flex items-center space-x-2 sm:col-span-10">
          <Controller<RuleCreationValidationSchema>
            name="frequency.times"
            render={({ field, fieldState, formState }) => (
              <TextField
                ref={field.ref}
                required
                name={field.name}
                value={field.value as string}
                label="Frequency"
                type="number"
                min={1}
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                defaultValue={formState.defaultValues?.frequency?.times}
                className="max-w-[125px]"
                onBlur={field.onBlur}
                onChange={(e) => {
                  if (/[^0-9]/g.test(e.currentTarget?.value)) {
                    e.preventDefault();

                    return false;
                  }
                  field.onChange(e);
                }}
              />
            )}
          />
          <span className="text-brand-500 mx-4 flex items-center font-bold">
            times
          </span>
          <Controller<RuleCreationValidationSchema>
            name="frequency.operator"
            render={({ field, fieldState, formState }) => (
              <SelectField
                ref={field.ref}
                name={field.name}
                label="Operator"
                value={field.value as string}
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                defaultValue={
                  formState.defaultValues?.frequency?.operator ??
                  FrequencyOperator.Each
                }
                onValueChange={field.onChange}
                onBlur={field.onBlur}
              >
                {Object.keys(FrequencyOperator).map((operator) => (
                  <SelectItem key={operator} value={operator}>
                    {makeHumanReadableString(operator)}
                  </SelectItem>
                ))}
              </SelectField>
            )}
          />
          <Controller<RuleCreationValidationSchema>
            name="frequency.duration"
            render={({ field, fieldState, formState }) => (
              <TextField
                ref={field.ref}
                required
                name={field.name}
                value={field.value as string}
                label="Duration"
                type="number"
                min={1}
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                defaultValue={formState.defaultValues?.frequency?.times}
                onBlur={field.onBlur}
                onChange={(e) => {
                  if (/[^0-9]/g.test(e.currentTarget?.value)) {
                    e.preventDefault();

                    return false;
                  }
                  field.onChange(e);
                }}
              />
            )}
          />
          <Controller<RuleCreationValidationSchema>
            name="frequency.durationType"
            render={({ field, fieldState, formState }) => (
              <SelectField
                ref={field.ref}
                name={field.name}
                label="Duration Type"
                value={field.value as string}
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                className="min-w-[180px] max-w-[200px]"
                defaultValue={
                  formState.defaultValues?.frequency?.durationType ??
                  FrequencyDurationType.Days
                }
                onValueChange={field.onChange}
                onBlur={field.onBlur}
              >
                {Object.keys(FrequencyDurationType).map((durationType) => (
                  <SelectItem key={durationType} value={durationType}>
                    {makeHumanReadableString(durationType)}
                  </SelectItem>
                ))}
              </SelectField>
            )}
          />
        </div>
        <div className="col-span-12 sm:col-span-2">
          {removeCycleVisible ? (
            <TextButton
              variant="danger"
              onClick={() => {
                form.setValue("frequency.times", "" as unknown as number, {
                  shouldDirty: true,
                  shouldTouch: true,
                });
                form.setValue("frequency", null);
              }}
            >
              Remove cycle
            </TextButton>
          ) : null}
        </div>
      </div>
    </LabeledSectionNext>
  );
}
