"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import {
  LabeledSectionNext,
  SelectField,
  SelectItem,
  TextField,
  Textarea,
} from "@nclarity/ui";
import { RuleAlertSeverity, RuleDispatcherAction } from "@nclarityai/contracts";
import { Controller } from "react-hook-form";

import { RuleCreationValidationSchema } from "@/app/(private)/insights/_core/validations";

export function CustomInsightsAlertForm() {
  return (
    <LabeledSectionNext label="...then, trigger the following alert">
      <div className="mb-8 grid grid-cols-12 items-center gap-2">
        <Controller<RuleCreationValidationSchema>
          name="alert.name"
          render={({ field, fieldState }) => (
            <TextField
              ref={field.ref}
              isRequired
              className="col-span-2"
              label="Alert Name"
              margin="dense"
              fieldSize="small"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              value={field.value as string}
              name={field.name}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <Controller<RuleCreationValidationSchema>
          name="alert.severity"
          render={({ field, fieldState, formState }) => (
            <SelectField
              ref={field.ref}
              required
              className="col-span-2"
              fieldSize="small"
              margin="dense"
              label="Severity"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              defaultValue={formState.defaultValues?.alert?.severity}
              name={field.name}
              value={field.value as string}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            >
              {Object.keys(RuleAlertSeverity).map((severity) => (
                <SelectItem key={severity} value={severity}>
                  {makeHumanReadableString(severity)}
                </SelectItem>
              ))}
            </SelectField>
          )}
        />
        <Controller<RuleCreationValidationSchema>
          name="alert.dispatcherAction"
          render={({ field, fieldState, formState }) => (
            <SelectField
              ref={field.ref}
              required
              className="col-span-3"
              fieldSize="small"
              margin="dense"
              label="Suggested dispatcher action(s)"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              defaultValue={formState.defaultValues?.alert?.dispatcherAction}
              name={field.name}
              value={field.value as string}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            >
              {Object.keys(RuleDispatcherAction).map((action) => (
                <SelectItem key={action} value={action}>
                  {action === "scheduleWithNextPM"
                    ? "Schedule With Next PM"
                    : makeHumanReadableString(action)}
                </SelectItem>
              ))}
            </SelectField>
          )}
        />
        <Controller<RuleCreationValidationSchema>
          name="isCbmEnabled"
          render={({ field, fieldState }) => {
            const value = field.value
              ? "Condition Based Maintenance"
              : "Standard";

            return (
              <SelectField
                ref={field.ref}
                required
                className="col-span-2"
                fieldSize="small"
                margin="dense"
                label="Type"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                name={field.name}
                value={value}
                defaultValue={value}
                onBlur={field.onBlur}
                onValueChange={(nextValue) => {
                  field.onChange(nextValue === "Condition Based Maintenance");
                }}
              >
                <SelectItem value="Standard">Standard</SelectItem>
                <SelectItem value="Condition Based Maintenance">
                  Condition Based Maintenance
                </SelectItem>
              </SelectField>
            );
          }}
        />
      </div>
      <Controller<RuleCreationValidationSchema>
        name="alert.recommendations"
        render={({ field, fieldState }) => (
          <Textarea
            ref={field.ref}
            required
            isFullWidth
            className="col-span-12"
            label="Recommendation(s) for technician"
            margin="normal"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value as string}
            name={field.name}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
    </LabeledSectionNext>
  );
}
