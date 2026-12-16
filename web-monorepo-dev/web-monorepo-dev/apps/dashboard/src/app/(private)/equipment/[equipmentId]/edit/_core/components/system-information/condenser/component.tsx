import { makeHumanReadableString } from "@nclarity/shared";
import { SelectField, SelectItem, TextField } from "@nclarity/ui";
import { xEquipmentProfiles } from "@nclarityai/contracts";
import { Fragment } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { createOptionsFromEnum } from "@/core/helpers/createOptionsFromEnum";
import { useSystemInformationGeneralSectionHook } from "../../../hooks/useSystemInformationGeneralSection";
import { EquipmentProfileInputFormShape } from "../../../validations";
import { CondenserMapper, HeadPressureControlId } from "./types";

export function SystemInformationCondenserSection() {
  const { watch, setValue } = useFormContext<EquipmentProfileInputFormShape>();
  const { profileNameUpdater } = useSystemInformationGeneralSectionHook();

  const headPressureControlWatch = watch(
    "systemInformation.headPressureControlId",
  );

  const profileIdUpdater = () => {
    setValue("systemInformation.id", "custom");
    setValue("systemInformation.isDefault", false);
  };

  return (
    <Fragment>
      <Controller
        name="systemInformation.condenserEfficiencyValue"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            margin="dense"
            fieldSize="small"
            label="Condenser Type"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value}
            name={field.name}
            onBlur={field.onBlur}
            onValueChange={(value) => {
              field.onChange(value);

              setValue(
                "systemInformation.condenserDTDCTOA",
                CondenserMapper[
                  value as xEquipmentProfiles.SystemProfileCondenserEfficiencyValue
                ].toString(),
              );

              profileNameUpdater();
            }}
          >
            {Object.entries(
              xEquipmentProfiles.SystemProfileCondenserEfficiencyValue,
            ).map(([key, value]) => (
              <SelectItem key={key} value={key}>
                {makeHumanReadableString(value)}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      <Controller
        name="systemInformation.condenserDTDCTOA"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            label="Over Ambient Air"
            margin="dense"
            type="number"
            invalid={Boolean(fieldState?.error)}
            helperText={fieldState?.error?.message}
            value={field.value?.toString()}
            name={field.name}
            onBlur={field.onBlur}
            onChange={(event) => {
              field.onChange(event);
              profileIdUpdater();
            }}
          />
        )}
      />
      <Controller
        name="systemInformation.headPressureControlId"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            label="Head Pressure Control Type"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value?.toString()}
            name={field.name}
            onBlur={field.onBlur}
            onValueChange={(value) => {
              field.onChange(value);
              profileIdUpdater();
            }}
          >
            {createOptionsFromEnum(HeadPressureControlId).map((option) => (
              <SelectItem key={option.label} value={option.value.toString()}>
                {option.label}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      {Number(headPressureControlWatch) > 0 ? (
        <Fragment>
          <Controller
            name="systemInformation.minCondTemperature"
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                isFullWidth
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                label="Minimum Condensing Temperature"
                margin="dense"
                name={field.name}
                fieldSize="small"
                type="number"
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event);
                  profileIdUpdater();
                }}
              />
            )}
          />
          <Controller
            name="systemInformation.minCondPressure"
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                isFullWidth
                margin="dense"
                fieldSize="small"
                type="number"
                label="Minimum Condensing Pressure (psig)"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                value={field.value}
                name={field.name}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event);
                  profileIdUpdater();
                }}
              />
            )}
          />
        </Fragment>
      ) : null}
      {Number(headPressureControlWatch) === 1 ? (
        <Controller
          name="systemInformation.pressureDifferential"
          render={({ field, fieldState }) => (
            <TextField
              ref={field.ref}
              isFullWidth
              margin="dense"
              fieldSize="small"
              type="number"
              label="Pressure Differential (psig)"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              value={field.value}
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
      <Controller
        name="systemInformation.compressorCount"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            label="Number of Circuits"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value?.toString()}
            name={field.name}
            onBlur={field.onBlur}
            onValueChange={(value) => {
              if (!value || value === "") {
                field.onChange(undefined);

                return;
              }

              field.onChange(value);
              profileIdUpdater();
            }}
          >
            {[1, 2, 3, 4].map((value) => (
              <SelectItem key={value} value={value.toString()}>
                {value}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
    </Fragment>
  );
}
