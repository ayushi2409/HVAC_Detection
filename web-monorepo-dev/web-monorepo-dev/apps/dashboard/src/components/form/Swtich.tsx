import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormControlProps as MuiFormControlProps,
  Switch,
} from "@mui/material";
import {
  Control,
  Controller,
  FieldValues,
  Path,
  PathValue,
} from "react-hook-form";

type SwitchFieldProps<TFormShape extends FieldValues> = {
  control?: Control<TFormShape>;
  FormControlProps: MuiFormControlProps;
  label?: string;
  name: Path<TFormShape>;
  defaultValue?: PathValue<TFormShape, Path<TFormShape>>;
  defaultChecked?: boolean;
  size?: "small" | "medium";
};

export default function SwitchField<TFormShape extends FieldValues>(
  props: SwitchFieldProps<TFormShape>,
) {
  const {
    FormControlProps: { error, ...FormControlProps },
    control,
    label,
    name,
    defaultValue,
    defaultChecked,
    size,
  } = props;

  return (
    <Controller<TFormShape>
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ fieldState, field }) => (
        <FormControl
          {...FormControlProps}
          error={Boolean(fieldState.error || error)}
        >
          <FormControlLabel
            label={label}
            value={field.value}
            name={field.name}
            defaultChecked={defaultChecked}
            control={
              <Switch
                checked={field.value as boolean}
                defaultChecked={defaultChecked}
                size={size}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event.target.checked);
                }}
              />
            }
          />
          {fieldState.error ? (
            <FormHelperText>{fieldState.error.message}</FormHelperText>
          ) : null}
        </FormControl>
      )}
    />
  );
}
