"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import { SelectField, SelectItem, TextField } from "@nclarity/ui";
import { xEquipmentProfiles } from "@nclarityai/contracts";
import { DateTime } from "luxon";
import React from "react";
import { Controller } from "react-hook-form";

import { ChillerEquipmentInputFormShape } from "@/app/(private)/equipment/[equipmentId]/edit/_core/validations/chillerEquipmentFormSchema";
import { CTRange } from "@/app/(private)/equipment/_core/service.client";
import { createOptionsFromEnum } from "@/core/helpers/createOptionsFromEnum";
import {
  CondenserManufacturers,
  EquipmentCondenserPhasesOptions,
} from "../../types";
import { PulseAccessoriesAutocomplete } from "../pulseAccessoriesAutocomplete";
import { PulseAreaServedAutocomplete } from "../pulseAreaServedAutocomplete";
import { PulseLocationAutocomplete } from "../pulseLocationAutocomplete";

export function ChillerEquipmentForm() {
  return (
    <React.Fragment>
      <Controller
        name="equipmentInfo.System.Name"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            margin="dense"
            label="Equipment Name *"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={(field.value as string) ?? ""}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Controller
        name="equipmentAge"
        render={({ field, fieldState }) => {
          const age = DateTime.now().diff(
            DateTime.fromMillis(Number(field.value)),
            "years",
          ).years;

          return (
            <TextField
              ref={field.ref}
              isFullWidth
              type="number"
              fieldSize="small"
              margin="dense"
              label="Equipment Age"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              value={field.value ? age.toFixed(0) : ""}
              onBlur={field.onBlur}
              onChange={(event) => {
                const now = DateTime.now();

                field.onChange(
                  now
                    .minus({ years: Number(event.target.value) })
                    .toMillis()
                    .toFixed(0),
                );
              }}
            />
          );
        }}
      />
      <PulseLocationAutocomplete />
      <PulseAreaServedAutocomplete />
      <PulseAccessoriesAutocomplete />
      <Controller
        name="equipmentInfo.System.systemType"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            disabled
            required
            fieldSize="small"
            label="System Type"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            name={field.name}
            value={field.value}
            defaultValue={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {/* cSpell:disable-next-line */}
            {createOptionsFromEnum(xEquipmentProfiles.EquipmentInfoSystemType)
              .filter(
                (option) =>
                  option.value !==
                  xEquipmentProfiles.EquipmentInfoSystemType.Split,
              )
              .map((option) => (
                <SelectItem key={option.label} value={option.value.toString()}>
                  {makeHumanReadableString(option.value.toString())}
                </SelectItem>
              ))}
          </SelectField>
        )}
      />
      <Controller
        name="equipmentInfo.System.nominalTonnage"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            margin="dense"
            label="System Tonnage"
            type="number"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            name={field.name}
            value={field.value}
            onBlur={field.onBlur}
            onChange={(event) => {
              field.onChange(Number(event.target.value));
            }}
          />
        )}
      />
      <Controller
        name="equipmentInfo.System.ratedCapacity"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            required
            isFullWidth
            fieldSize="small"
            margin="dense"
            label="Total Rated Capacity (BTU/h)"
            type="number"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            name={field.name}
            value={field.value}
            onBlur={field.onBlur}
            onChange={(event) => {
              field.onChange(Number(event.target.value));
            }}
          />
        )}
      />
      <Controller
        name="equipmentInfo.System.frequency"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            label="System Frequency"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            name={field.name}
            value={field.value ?? ""}
            defaultValue={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {/* cSpell:disable-next-line */}
            {createOptionsFromEnum(
              xEquipmentProfiles.EquipmentInfoSystemFrequency,
            ).map((option) => (
              <SelectItem key={option.label} value={option.value.toString()}>
                {option.value}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      <Controller
        name="equipmentInfo.manufacturer"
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
      <Controller
        name="equipmentInfo.serialNumber"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            label="Model Number"
            fieldSize="small"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value?.toString()}
            name={field.name}
            onBlur={field.onBlur}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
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
            value={field.value?.toString()}
            name={field.name}
            onBlur={field.onBlur}
            onChange={field.onChange}
          />
        )}
      />
      <Controller<ChillerEquipmentInputFormShape>
        name="equipmentInfo.System.chillerPhase"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            label="Chiller Phase"
            fieldSize="small"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value?.toString()}
            name={field.name}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {EquipmentCondenserPhasesOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      <Controller<ChillerEquipmentInputFormShape>
        name="equipmentInfo.System.chillerVoltage" //nominalVoltage
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            label="Chiller Voltage"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            name={field.name}
            value={field.value?.toString()}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {/* cSpell:disable-next-line */}
            {createOptionsFromEnum(
              xEquipmentProfiles.EquipmentInfoCondenserNominalVoltage,
            ).map((option) => (
              <SelectItem key={option.label} value={option.value.toString()}>
                {option.value}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      <Controller
        name="ctRange"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            sortItems={false}
            fieldSize="small"
            label="CT Range"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            name={field.name}
            value={field.value ?? ""}
            defaultValue={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            <SelectItem value={CTRange.ZeroToOneHundredAmps}>0-100A</SelectItem>
            <SelectItem value={CTRange.ZeroToThreeHundredAmps}>
              0-300A
            </SelectItem>
            <SelectItem value={CTRange.ZeroToOneThousandAmps}>
              0-1000A
            </SelectItem>
          </SelectField>
        )}
      />
    </React.Fragment>
  );
}
