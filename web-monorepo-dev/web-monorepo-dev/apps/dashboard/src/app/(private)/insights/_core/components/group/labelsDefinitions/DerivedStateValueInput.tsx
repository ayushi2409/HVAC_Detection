import { SelectField, SelectItem } from "@nclarity/ui";
import { get } from "lodash";
import { Controller } from "react-hook-form";

import { RuleCreationValidationSchema } from "@/app/(private)/insights/_core/validations";
import { LabelInputRendererProps } from ".";
import { telemetryDerivedStateOptions } from "./options";

export function DerivedStateLabelInput(props: LabelInputRendererProps) {
  const { name, label } = props;

  return (
    <Controller<RuleCreationValidationSchema>
      name={name}
      render={({ field, fieldState, formState }) => (
        <SelectField
          required
          label={label}
          className="col-span-3"
          margin="dense"
          fieldSize="small"
          defaultValue={(get(formState.defaultValues, name) as string) ?? ""}
          invalid={Boolean(fieldState.error)}
          helperText={fieldState.error?.message}
          value={field.value as string}
          name={field.name}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
        >
          {telemetryDerivedStateOptions.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectField>
      )}
    />
  );
}
