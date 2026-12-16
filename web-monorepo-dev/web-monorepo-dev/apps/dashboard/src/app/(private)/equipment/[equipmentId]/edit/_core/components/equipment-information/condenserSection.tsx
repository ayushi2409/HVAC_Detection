import { SelectField, SelectItem, TextField } from "@nclarity/ui";
import { xEquipmentProfiles } from "@nclarityai/contracts";
import { Fragment } from "react";
import { Controller } from "react-hook-form";

import { createOptionsFromEnum } from "@/core/helpers/createOptionsFromEnum";
import { CondenserManufacturers } from "../../types";
import { EquipmentProfileInputFormShape } from "../../validations";

export function CondenserSectionForm() {
  return (
    <Fragment>
      <Controller<EquipmentProfileInputFormShape>
        name="equipmentInfo.Condenser.Manufacturer"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            label="Manufacturer"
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
            {createOptionsFromEnum(CondenserManufacturers).map((option) => (
              <SelectItem key={option.label} value={option.value.toString()}>
                {option.value}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      <Controller<EquipmentProfileInputFormShape>
        name="equipmentInfo.Condenser.ModelNumber"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            label="Model Number"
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
        name="serialNumber"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            label="Serial Number"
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
        name="equipmentInfo.Condenser.Phase"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            label="Condenser Phase"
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
            {createOptionsFromEnum(
              xEquipmentProfiles.EquipmentInfoCondenserPhase,
            ).map((option) => (
              <SelectItem key={option.value} value={option.value.toString()}>
                {option.label}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      <Controller<EquipmentProfileInputFormShape>
        name="equipmentInfo.Condenser.NominalVoltage"
        render={({ field, fieldState }) => (
          <SelectField
            isFullWidth
            required
            label="Condenser Voltage"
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
            {Object.values(
              xEquipmentProfiles.EquipmentInfoCondenserNominalVoltage,
            )
              .slice(0, 3)
              .map((option) => (
                <SelectItem key={option} value={option.toString()}>
                  {option}
                </SelectItem>
              ))}
          </SelectField>
        )}
      />
    </Fragment>
  );
}
