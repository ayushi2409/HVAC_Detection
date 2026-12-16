import { SelectField, SelectItem } from "@nclarity/ui";
import { get } from "lodash";
import { Controller } from "react-hook-form";

import { RuleCreationValidationSchema } from "@/app/(private)/insights/_core/validations";
import { targetPressureOptions } from "./options";
import type { LabelInputRendererProps } from "./types";

export function TargetValueLabelInput(props: LabelInputRendererProps) {
  const { name, label } = props;

  return (
    <Controller<RuleCreationValidationSchema>
      name={name}
      render={({ field, fieldState, formState }) => (
        <SelectField
          ref={field.ref}
          required
          className="col-span-3"
          margin="dense"
          label={label}
          fieldSize="small"
          defaultValue={(get(formState.defaultValues, name) as string) ?? ""}
          invalid={Boolean(fieldState.error)}
          helperText={fieldState.error?.message}
          value={field.value as string}
          name={field.name}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
        >
          {targetPressureOptions.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectField>
      )}
    />
  );
}
