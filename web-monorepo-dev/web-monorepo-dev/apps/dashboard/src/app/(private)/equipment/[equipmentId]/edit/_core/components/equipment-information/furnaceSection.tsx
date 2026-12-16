import { SelectField, SelectItem, TextField } from "@nclarity/ui";
import { xEquipmentProfiles } from "@nclarityai/contracts";
import { Fragment } from "react";
import { Controller } from "react-hook-form";

import { EquipmentCondenserPhasesOptions } from "../../types";
import { EquipmentProfileInputFormShape } from "../../validations";

export function FurnaceSectionForm() {
  return (
    <Fragment>
      <Controller<EquipmentProfileInputFormShape>
        name="equipmentInfo.Furnace.Phase"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            label="Furnace Phase"
            fieldSize="small"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value?.toString() ?? ""}
            defaultValue={field.value?.toString()}
            name={field.name}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {EquipmentCondenserPhasesOptions.map((option) => (
              <SelectItem
                key={`equipmentInfo.furnace.phase.option.${option.value}`}
                value={option.value}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      <Controller<EquipmentProfileInputFormShape>
        name="equipmentInfo.Furnace.NominalVoltage"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            label="Furnace Voltage"
            fieldSize="small"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value?.toString() ?? ""}
            defaultValue={field.value?.toString()}
            name={field.name}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {Object.entries(
              xEquipmentProfiles.EquipmentInfoCondenserNominalVoltage,
            )
              .slice(0, 3)
              .map(([key, value]) => (
                <SelectItem key={key} value={value.toString()}>
                  {value}
                </SelectItem>
              ))}
          </SelectField>
        )}
      />
      <Controller<EquipmentProfileInputFormShape>
        name="equipmentInfo.Furnace.ratedOutput"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isRequired
            isFullWidth
            type="number"
            label="Rated Output (BTU/h)"
            fieldSize="small"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value?.toString() ?? ""}
            name={field.name}
            onBlur={field.onBlur}
            onChange={field.onChange}
          />
        )}
      />
      <Controller<EquipmentProfileInputFormShape>
        name="equipmentInfo.Furnace.tempRise.value1"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isRequired
            isFullWidth
            type="number"
            label="Allowable Temperature Rise From"
            fieldSize="small"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value?.toString() ?? ""}
            name={field.name}
            onBlur={field.onBlur}
            onChange={field.onChange}
          />
        )}
      />
      <Controller<EquipmentProfileInputFormShape>
        name="equipmentInfo.Furnace.tempRise.value2"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isRequired
            isFullWidth
            type="number"
            label="Allowable Temperature Rise To"
            fieldSize="small"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value?.toString() ?? ""}
            name={field.name}
            onBlur={field.onBlur}
            onChange={field.onChange}
          />
        )}
      />
    </Fragment>
  );
}
