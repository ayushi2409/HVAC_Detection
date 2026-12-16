import { SelectField, SelectItem } from "@nclarity/ui";
import { Autocomplete, TextField } from "@mui/material";
import { Equipment } from "@nclarityai/contracts";
import { Controller } from "react-hook-form";

import { TelemetryHistoryFormValues } from "../../../../../features/telemetry-history/validations";
import { useEquipmentMultiple } from "../hooks/useEquipmentMultiple";
import { useEquipmentSelector } from "../hooks/useEquipmentSelector";

export function TelemetryHistoryEquipmentSelector() {
  const { corporationsQuery, equipmentOptions } = useEquipmentSelector();

  return (
    <div className="container mx-auto">
      <div className="mx-auto max-w-md">
        <Controller<TelemetryHistoryFormValues>
          name="corporateId"
          render={({ field, fieldState }) => (
            <SelectField
              ref={field.ref}
              required
              isFullWidth
              fieldSize="small"
              margin="normal"
              label="Corporate"
              name={field.name}
              value={field.value ? String(field.value) : ""}
              invalid={!!fieldState.error}
              helperText={fieldState.error?.message}
              onValueChange={(value) => field.onChange(Number(value))}
              onBlur={field.onBlur}
            >
              {corporationsQuery.data?.map((corporate) => (
                <SelectItem key={corporate.id} value={String(corporate.id)}>
                  {corporate.companyName}
                </SelectItem>
              ))}
            </SelectField>
          )}
        />
        {equipmentOptions.length > 0 ? (
          <Controller<TelemetryHistoryFormValues>
            name="equipment"
            render={({ field, fieldState }) => {
              const { onChange, getOptionLabel } =
                // eslint-disable-next-line react-hooks/rules-of-hooks
                useEquipmentMultiple();

              const value = equipmentOptions.filter((equipment) => {
                if (field.value && Array.isArray(field.value)) {
                  return field.value.includes(equipment.id);
                }
              });

              return (
                <Autocomplete<Equipment, true, false, false>
                  ref={field.ref}
                  multiple
                  selectOnFocus
                  clearOnBlur
                  handleHomeEndKeys
                  value={value}
                  options={equipmentOptions}
                  getOptionLabel={getOptionLabel}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      required
                      variant="outlined"
                      size="small"
                      label="Equipment"
                      name={field.name}
                      error={Boolean(fieldState.error)}
                      helperText={fieldState.error?.message}
                      placeholder="Select equipment"
                      className="mt-4"
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  )}
                  onChange={onChange(field.onChange)}
                  onBlur={field.onBlur}
                />
              );
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
