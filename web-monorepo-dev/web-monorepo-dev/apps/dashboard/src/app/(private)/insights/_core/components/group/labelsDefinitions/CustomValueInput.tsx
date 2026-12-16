import { TextField } from "@nclarity/ui";
import { Controller } from "react-hook-form";

import { RuleCreationValidationSchema } from "@/app/(private)/insights/_core/validations";
import type { LabelInputRendererProps } from "./types";

export function CustomValueInput(props: LabelInputRendererProps) {
  const { name } = props;

  return (
    <Controller<RuleCreationValidationSchema>
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          ref={field.ref}
          required
          className="col-span-3"
          margin="dense"
          fieldSize="small"
          label="Custom Value"
          defaultValue=""
          invalid={Boolean(fieldState.error)}
          helperText={fieldState.error?.message}
          name={field.name}
          value={field.value as string}
          onChange={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  );
}
