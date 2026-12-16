import FormControl, { FormControlProps } from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select, { SelectProps } from "@mui/material/Select";
import React, { useId } from "react";

export default function CustomSelect({
  label,
  value,
  options,
  handleChange,
  variant = "outlined",
  name,
  ...rest
}: FormControlProps & {
  label: string;
  value: string | number;
  options: { label: string; value: string | number }[];
  handleChange: SelectProps["onChange"];
  name?: string;
}) {
  const id = `id_${useId()}`;

  return (
    <FormControl variant={variant} {...rest}>
      <InputLabel htmlFor={id}>{label}</InputLabel>
      <Select
        value={value}
        label={label}
        name={name}
        inputProps={{
          id,
        }}
        onChange={handleChange}
      >
        {options.map((o) => (
          <MenuItem key={`option_${o.value}`} value={o.value}>
            {o.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
