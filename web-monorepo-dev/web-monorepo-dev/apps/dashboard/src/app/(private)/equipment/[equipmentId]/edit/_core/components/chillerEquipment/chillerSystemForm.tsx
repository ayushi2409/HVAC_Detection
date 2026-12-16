"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import {
  LabeledSectionNext,
  SelectField,
  SelectItem,
  Switch,
  TextField,
} from "@nclarity/ui";
import {
  SystemProfileSystemType,
  xEquipmentProfiles,
} from "@nclarityai/contracts";
import { Controller, useFormContext } from "react-hook-form";

import { createOptionsFromEnum } from "@/core/helpers/createOptionsFromEnum";
import { ChillerEquipmentInputFormShape } from "../../validations/chillerEquipmentFormSchema";

export function ChillerSystemForm(props: {
  refrigerantList: xEquipmentProfiles.Refrigerant[];
}) {
  const { refrigerantList } = props;

  const { watch, setValue, getValues } =
    useFormContext<ChillerEquipmentInputFormShape>();
  const compressorWatcher = watch("systemProfile.compressorType");

  const showOilLoop =
    compressorWatcher === xEquipmentProfiles.CompressorType.Centrifugal ||
    compressorWatcher === xEquipmentProfiles.CompressorType.Screw;
  const isOilLoop = watch("systemProfile.oilLoop") ?? false;
  const circuitsArr = [1, 2];

  if (!isOilLoop) {
    circuitsArr.push(3);
  } else if (circuitsArr.length === 3) {
    circuitsArr.pop();
  }

  return (
    <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white text-black/[87%] shadow-md transition-shadow">
      <div className="flex items-center p-4">
        <h2 className="text-brand-500 m-0 text-2xl font-normal leading-5">
          System Information
        </h2>
      </div>
      <div className="p-4 last:pb-6">
        <LabeledSectionNext className="grid gap-1" label="Profile">
          <Controller
            name="systemProfile.profileName"
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                required
                isFullWidth
                fieldSize="small"
                margin="dense"
                type="text"
                label="Profile Name*"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                value={(field.value as string) ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          <Controller<ChillerEquipmentInputFormShape>
            name="systemProfile.systemType"
            render={({ field, fieldState }) => (
              <SelectField
                ref={field.ref}
                isFullWidth
                required
                disabled
                fieldSize="small"
                margin="dense"
                label="System Type"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                value={field.value?.toString()}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
              >
                {createOptionsFromEnum(SystemProfileSystemType).map(
                  (option) => (
                    <SelectItem
                      key={option.label}
                      value={option.value.toString()}
                    >
                      {makeHumanReadableString(option.value.toString())}
                    </SelectItem>
                  ),
                )}
              </SelectField>
            )}
          />
          <Controller
            name="systemProfile.refMeteringDeviceType"
            render={({ field, fieldState }) => (
              <SelectField
                ref={field.ref}
                isFullWidth
                required
                fieldSize="small"
                label="Refrigerant Metering Device"
                margin="dense"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
              >
                {/* cSpell:disable-next-line */}
                {createOptionsFromEnum(
                  xEquipmentProfiles.SystemProfileMeteringDeviceType,
                ).map((option) => (
                  <SelectItem
                    key={option.label}
                    value={option.value.toString()}
                  >
                    {makeHumanReadableString(option.value.toString())}
                  </SelectItem>
                ))}
              </SelectField>
            )}
          />
          <Controller
            name="systemProfile.refrigerantId"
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
                  field.onChange(Number(event));
                }}
              >
                {refrigerantList.map((value) => (
                  <SelectItem
                    key={value.name}
                    value={value.refrigerantId.toString()}
                  >
                    {value.name}
                  </SelectItem>
                ))}
              </SelectField>
            )}
          />
          <Controller
            name="systemProfile.compressorType"
            render={({ field, fieldState }) => (
              <SelectField
                ref={field.ref}
                isFullWidth
                required
                fieldSize="small"
                label="Compressor Type"
                margin="dense"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                value={field.value?.toString()}
                name={field.name}
                onBlur={field.onBlur}
                onValueChange={(value) => {
                  field.onChange(value);

                  if (
                    value === xEquipmentProfiles.CompressorType.Scroll ||
                    value === xEquipmentProfiles.CompressorType.Reciprocating
                  ) {
                    setValue("systemProfile.oilLoop", false, {
                      shouldDirty: true,
                    });
                  }
                }}
              >
                {createOptionsFromEnum(xEquipmentProfiles.CompressorType).map(
                  (option) => (
                    <SelectItem key={option.label} value={option.label}>
                      {makeHumanReadableString(option.label)}
                    </SelectItem>
                  ),
                )}
              </SelectField>
            )}
          />

          {showOilLoop ? (
            <Controller
              name="systemProfile.oilLoop"
              render={({ field }) => {
                return (
                  <div className="flex items-center gap-2">
                    <Switch
                      ref={field.ref}
                      required
                      checked={field.value}
                      name={field.name}
                      onBlur={field.onBlur}
                      onCheckedChange={(value) => {
                        field.onChange(value);
                        const refCircuits = getValues(
                          "systemProfile.numberOfRefrigerantCircuits",
                        );

                        if (value && refCircuits === 3) {
                          setValue(
                            "systemProfile.numberOfRefrigerantCircuits",
                            2,
                          );
                        }
                      }}
                    />
                    <p className="text-sm font-normal">Oil Loop</p>
                  </div>
                );
              }}
            />
          ) : null}
          <Controller
            name="systemProfile.capacityControl"
            render={({ field, fieldState }) => (
              <SelectField
                ref={field.ref}
                isFullWidth
                required
                fieldSize="small"
                label="Capacity Control"
                margin="dense"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                value={field.value?.toString()}
                name={field.name}
                onBlur={field.onBlur}
                onValueChange={(value) => {
                  field.onChange(value);
                }}
              >
                {createOptionsFromEnum(
                  xEquipmentProfiles.CapacityControlType,
                ).map((option) => (
                  <SelectItem
                    key={option.label}
                    value={option.value.toString()}
                  >
                    {makeHumanReadableString(option.label)}
                  </SelectItem>
                ))}
              </SelectField>
            )}
          />

          <Controller
            name="systemProfile.numberOfRefrigerantCircuits"
            render={({ field, fieldState }) => (
              <SelectField
                key={`${isOilLoop}_${circuitsArr.join(",")}`}
                ref={field.ref}
                isFullWidth
                required
                fieldSize="small"
                label="Number of Refrigerant Circuits"
                margin="dense"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                value={field.value?.toString()}
                name={field.name}
                onBlur={field.onBlur}
                onValueChange={(value) => {
                  field.onChange(Number(value));
                }}
              >
                {circuitsArr.map((value) => (
                  <SelectItem key={value} value={value.toString()}>
                    {value}
                  </SelectItem>
                ))}
              </SelectField>
            )}
          />
        </LabeledSectionNext>
      </div>
    </div>
  );
}
