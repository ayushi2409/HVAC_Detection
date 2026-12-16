"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import { SelectField, SelectItem, TextField } from "@nclarity/ui";
import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup,
} from "@mui/material";
import {
  SystemProfileHeatingMode,
  xEquipmentProfiles,
} from "@nclarityai/contracts";
import { Fragment } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { useFetchRefrigerantsList } from "@/app/(private)/equipment/[equipmentId]/edit/_core/hooks/useRefrigerantsList";
import { createOptionsFromEnum } from "@/core/helpers/createOptionsFromEnum";
import { useSystemInformationGeneralSectionHook } from "../../../hooks/useSystemInformationGeneralSection";
import { EquipmentProfileInputFormShape } from "../../../validations";

export function SystemInformationGeneralSection() {
  const { systemProfiles, isHeatPump, onProfileChange, profileNameUpdater } =
    useSystemInformationGeneralSectionHook();
  const { setValue, getValues } =
    useFormContext<EquipmentProfileInputFormShape>();
  const refrigerantList = useFetchRefrigerantsList();

  const profileId = getValues("systemInformation.id");
  const profileIdUpdater = () => {
    setValue("systemInformation.id", "custom");
    setValue("systemInformation.isDefault", false);
  };

  const systemProfileData = systemProfiles.data?.filter((item) => {
    return item.isDefault === true;
  });

  if (
    profileId !== "custom" &&
    !systemProfileData.find((item) => item.id === profileId)
  ) {
    const profile = systemProfiles.data.find((item) => item.id === profileId);

    if (profile) {
      systemProfileData.push(profile);
    }
  }

  return (
    <Fragment>
      {systemProfiles.isSuccess ? (
        <Controller<EquipmentProfileInputFormShape>
          name="systemInformation.id"
          render={({ field, fieldState }) => (
            <SelectField
              ref={field.ref}
              isFullWidth
              required
              sortItems={false}
              fieldSize="small"
              label="Profile"
              margin="dense"
              disabled={systemProfiles.isLoading}
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              value={(field.value as string) ?? ""}
              name={field.name}
              onBlur={field.onBlur}
              onValueChange={(value) => {
                onProfileChange(value);
              }}
            >
              <SelectItem value="custom">Custom</SelectItem>
              {systemProfileData
                ?.toSorted((a, b) =>
                  (a.profileName ?? "").localeCompare(b.profileName ?? ""),
                )
                .map((item) => {
                  return (
                    <SelectItem key={item.id} value={item.id.toString()}>
                      {item.profileName}
                    </SelectItem>
                  );
                })}
            </SelectField>
          )}
        />
      ) : null}
      <Controller
        name="systemInformation.profileName"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            label="Profile Name"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value}
            name={field.name}
            onBlur={field.onBlur}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        name="systemInformation.systemType"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            label="System Type"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value}
            name={field.name}
            onBlur={field.onBlur}
            onValueChange={(event) => {
              field.onChange(event);
              profileNameUpdater();
            }}
          >
            {createOptionsFromEnum(xEquipmentProfiles.SystemProfileSystemType)
              .filter(
                (option) =>
                  option.value !==
                  xEquipmentProfiles.SystemProfileSystemType.Refrigerator,
              )
              .map((option) => (
                <SelectItem key={option.label} value={option.value.toString()}>
                  {makeHumanReadableString(option.value.toString())}
                </SelectItem>
              ))}
          </SelectField>
        )}
      />
      {isHeatPump ? (
        <Controller
          name="systemInformation.heatingMode"
          render={({ field, fieldState }) => {
            const value = field.value
              ? SystemProfileHeatingMode.heating
              : SystemProfileHeatingMode.cooling;

            const onChange = (
              event: React.ChangeEvent<HTMLInputElement>,
              value: string,
            ) => {
              field.onChange({
                ...event,
                target: {
                  ...event.target,
                  value: value === SystemProfileHeatingMode.heating,
                },
              });
              profileIdUpdater();
            };

            return (
              <FormControl error={Boolean(fieldState.error)} margin="dense">
                <FormLabel>Heat Pump Mode</FormLabel>
                <RadioGroup
                  name={field.name}
                  value={value}
                  onChange={onChange}
                  onBlur={field.onBlur}
                >
                  <FormControlLabel
                    value={SystemProfileHeatingMode.cooling}
                    control={<Radio />}
                    inputRef={field.ref}
                    label="Cooling"
                    classes={{ root: "m-0" }}
                  />
                  <FormControlLabel
                    value={SystemProfileHeatingMode.heating}
                    control={<Radio />}
                    inputRef={field.ref}
                    label="Heating"
                    classes={{ root: "m-0" }}
                  />
                </RadioGroup>
                <FormHelperText>{fieldState.error?.message}</FormHelperText>
              </FormControl>
            );
          }}
        />
      ) : null}
      <Controller
        name="systemInformation.meteringDeviceType"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            label="Metering Device Type"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value}
            name={field.name}
            onBlur={field.onBlur}
            onValueChange={(event) => {
              field.onChange(event);
              profileNameUpdater();
            }}
          >
            {createOptionsFromEnum(
              xEquipmentProfiles.SystemProfileMeteringDeviceType,
            ).map((option) => (
              <SelectItem key={option.label} value={option.value.toString()}>
                {makeHumanReadableString(option.value.toString())}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      <Controller
        name="systemInformation.refrigerantId"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            label="Refrigerant"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value?.toString()}
            name={field.name}
            onBlur={field.onBlur}
            onValueChange={(event) => {
              field.onChange(event);
              profileNameUpdater();
            }}
          >
            {refrigerantList.data?.map(
              (value: xEquipmentProfiles.Refrigerant) => (
                <SelectItem
                  key={value.name}
                  value={value.refrigerantId.toString()}
                >
                  {value.name}
                </SelectItem>
              ),
            )}
          </SelectField>
        )}
      />
    </Fragment>
  );
}
