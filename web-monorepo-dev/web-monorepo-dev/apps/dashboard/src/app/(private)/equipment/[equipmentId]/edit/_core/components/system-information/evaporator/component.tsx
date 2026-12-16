import { makeHumanReadableString } from "@nclarity/shared";
import { SelectField, SelectItem, TextField } from "@nclarity/ui";
import { xEquipmentProfiles } from "@nclarityai/contracts";
import { Fragment } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { createOptionsFromEnum } from "@/core/helpers/createOptionsFromEnum";
import { EquipmentProfileInputFormShape } from "../../../validations";

export function SystemInformationEvaporatorSection() {
  const { watch, setValue } = useFormContext<EquipmentProfileInputFormShape>();

  const isSystemTypeRefrigeration =
    watch("systemInformation.systemType") ===
    xEquipmentProfiles.SystemProfileSystemType.Refrigerator;

  const profileIdUpdater = () => {
    setValue("systemInformation.id", "custom");
    setValue("systemInformation.isDefault", false);
  };

  return (
    <Fragment>
      <Controller
        name="systemInformation.evaporatorEfficiencyValue"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            margin="dense"
            label="Evaporator Efficiency Value"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value?.toString() ?? ""}
            defaultValue={field.value?.toString()}
            name={field.name}
            onBlur={field.onBlur}
            onValueChange={(value) => {
              field.onChange(value);
              profileIdUpdater();
            }}
          >
            {createOptionsFromEnum(
              xEquipmentProfiles.SystemProfileEvaporatorEfficiencyValue,
            ).map((option) => (
              <SelectItem key={option.label} value={option.value.toString()}>
                {makeHumanReadableString(option.value.toString())}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      {isSystemTypeRefrigeration ? (
        <Controller<EquipmentProfileInputFormShape>
          name="systemInformation.boxTemperature"
          render={({ field, fieldState }) => (
            <TextField
              ref={field.ref}
              isFullWidth
              type="number"
              margin="dense"
              fieldSize="small"
              label="Box Temperature"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              value={field.value?.toString() ?? ""}
              name={field.name}
              onBlur={field.onBlur}
              onChange={(event) => {
                field.onChange(event);
                profileIdUpdater();
              }}
            />
          )}
        />
      ) : null}
    </Fragment>
  );
}
