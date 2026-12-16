import { SelectField, SelectItem, SwitchField, TextField } from "@nclarity/ui";
import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup,
} from "@mui/material";
import {
  EquipmentInfoBlowerType,
  EquipmentInfoIfmVoltage,
  EquipmentInfoIncludes,
  // cSpell:disable-next-line
  EquipmentInfoSytemFrequency,
  FurnaceUnitType,
} from "@nclarityai/contracts";
import { DateTime } from "luxon";
import * as math from "mathjs";
import { ChangeEvent, Fragment } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { CTRange } from "@/app/(private)/equipment/_core/service.client";
import { createOptionsFromEnum } from "@/core/helpers/createOptionsFromEnum";
import usePrevious from "@/core/hooks/usePrevious";
import { EquipmentProfileInputFormShape } from "../../validations";
import { PulseAccessoriesAutocomplete } from "../pulseAccessoriesAutocomplete";
import { PulseAreaServedAutocomplete } from "../pulseAreaServedAutocomplete";
import { PulseLocationAutocomplete } from "../pulseLocationAutocomplete";

export function SystemSectionForm() {
  const { setValue, watch, unregister, formState } =
    useFormContext<EquipmentProfileInputFormShape>();

  const includesFurnace = watch("equipmentInfo.System.includes");
  const previousOaSensorOptional = usePrevious(watch("oaSensorOptional"));
  const previousVoltsSensorOptional = usePrevious(watch("voltsSensorOptional"));

  const onChangeRatedCapacity = (event: ChangeEvent<HTMLInputElement>) => {
    const ratedCapacity = event.target.value;
    const calculated = Number(ratedCapacity) / 12000;
    let formattedValue = calculated.toFixed(2);

    if (Number(formattedValue) % 1 === 0) {
      formattedValue = String(parseInt(formattedValue, 10));
    }
    setValue("equipmentInfo.System.nominalTonnage", formattedValue, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: Boolean(
        formState.errors.equipmentInfo?.System?.nominalTonnage,
      ),
    });
    setValue("equipmentInfo.System.ratedCapacity", ratedCapacity, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: Boolean(
        formState.errors.equipmentInfo?.System?.ratedCapacity,
      ),
    });
  };

  const onChangeNominalTonnage = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.value) {
      setValue("equipmentInfo.System.ratedCapacity", "", {
        shouldDirty: false,
        shouldTouch: false,
      });
      setValue("equipmentInfo.System.nominalTonnage", "", {
        shouldDirty: false,
        shouldTouch: false,
      });

      return;
    }

    const nominalTonnage = event.target.value;
    const value = math.format(
      math.chain(parseFloat(nominalTonnage)).multiply(12000).done(),
      {
        notation: "fixed",
        precision: 0,
      },
    );

    setValue("equipmentInfo.System.ratedCapacity", value.toString(), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: Boolean(
        formState.errors.equipmentInfo?.System?.ratedCapacity,
      ),
    });
    setValue("equipmentInfo.System.nominalTonnage", nominalTonnage.toString(), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: Boolean(
        formState.errors.equipmentInfo?.System?.nominalTonnage,
      ),
    });
  };

  const oaSensorOptional = watch("oaSensorOptional");
  const shouldShowOaWarning =
    previousOaSensorOptional === "sensors" && oaSensorOptional === "weather";

  const voltsSensorOptional = watch("voltsSensorOptional");
  const shouldShowVoltsWarning =
    previousVoltsSensorOptional === "sensors" &&
    voltsSensorOptional === "voltage";

  return (
    <Fragment>
      <Controller<EquipmentProfileInputFormShape>
        name="equipmentInfo.System.Name"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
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
        name="oaSensorOptional"
        render={({ field, fieldState }) => (
          <FormControl error={Boolean(fieldState.error)} margin="dense">
            <FormLabel sx={{ mb: 1 }}>Obtain Outdoor Air From</FormLabel>
            <RadioGroup
              name={field.name}
              value={field.value ?? ""}
              classes={{ root: "flex-row" }}
              onChange={field.onChange}
              onBlur={field.onBlur}
            >
              <FormControlLabel
                value="sensors"
                control={<Radio />}
                inputRef={field.ref}
                label="Pulse's Sensors"
              />
              <FormControlLabel
                value="weather"
                control={<Radio />}
                inputRef={field.ref}
                label="Local Weather Station"
              />
            </RadioGroup>
            {fieldState.error ? (
              <FormHelperText>{fieldState.error?.message}</FormHelperText>
            ) : null}
            {shouldShowOaWarning ? (
              <FormHelperText sx={{ color: "warning.main" }}>
                Note: this action is irreversible, hence all data shown once
                this is saved will be from a local weather station near the
                Pulses&apos;s location
              </FormHelperText>
            ) : null}
          </FormControl>
        )}
      />
      <Controller
        name="voltsSensorOptional"
        render={({ field, fieldState }) => (
          <FormControl error={Boolean(fieldState.error)} margin="dense">
            <FormLabel sx={{ mb: 1 }}>Obtain Voltage From</FormLabel>
            <RadioGroup
              name={field.name}
              value={field.value ?? ""}
              classes={{ root: "flex-row" }}
              onChange={field.onChange}
              onBlur={field.onBlur}
            >
              <FormControlLabel
                value="sensors"
                control={<Radio />}
                inputRef={field.ref}
                label="Pulse's Sensors"
              />
              <FormControlLabel
                value="voltage"
                control={<Radio />}
                inputRef={field.ref}
                label="System Profile"
              />
            </RadioGroup>
            {fieldState.error ? (
              <FormHelperText>{fieldState.error?.message}</FormHelperText>
            ) : null}
            {shouldShowVoltsWarning ? (
              <FormHelperText sx={{ color: "warning.main" }}>
                Note: this action is irreversible, hence all data shown once
                this is saved will be from condenser voltage in the system
                profile.
              </FormHelperText>
            ) : null}
          </FormControl>
        )}
      />
      <Controller<EquipmentProfileInputFormShape>
        name="ts_inservice"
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

                if (Number(event?.target?.value || 0) < 0) {
                  field.onChange(now.minus({ years: 0 }).toMillis().toFixed(0));

                  return;
                }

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
          <TextField
            ref={field.ref}
            isFullWidth
            disabled
            fieldSize="small"
            margin="dense"
            label="System Type *"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            name={field.name}
            value={field.value ?? ""}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Controller
        name="equipmentInfo.System.nominalTonnage"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            fieldSize="small"
            margin="dense"
            label="System Tonnage *"
            type="number"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            name={field.name}
            value={field.value}
            onChange={onChangeNominalTonnage}
            onBlur={field.onBlur}
          />
        )}
      />
      <Controller
        name="equipmentInfo.System.ratedCapacity"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            fieldSize="small"
            margin="dense"
            label="Total Rated Capacity (BTU/h) *"
            type="number"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            name={field.name}
            value={field.value ?? ""}
            onChange={onChangeRatedCapacity}
            onBlur={field.onBlur}
          />
        )}
      />
      <Controller
        name="equipmentInfo.System.ratedAirflow"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            fieldSize="small"
            margin="dense"
            label="Total Rated Airflow (cfm)"
            type="number"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value ?? ""}
            name={field.name}
            onBlur={field.onBlur}
            onChange={field.onChange}
          />
        )}
      />
      <Controller<EquipmentProfileInputFormShape>
        name="equipmentInfo.System.includes"
        render={({ fieldState, field, formState }) => {
          const includes =
            formState.defaultValues?.equipmentInfo?.System?.includes ??
            EquipmentInfoIncludes.Furnace;
          const defaultChecked = includes === EquipmentInfoIncludes.Furnace;
          const value = field.value === EquipmentInfoIncludes.Furnace;

          return (
            <SwitchField
              ref={field.ref}
              isRequired
              margin="dense"
              layout="horizontal"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              checked={value}
              defaultChecked={defaultChecked}
              label="Does the system include a furnace unit?"
              name={field.name}
              onBlur={field.onBlur}
              onCheckedChange={(newValue) => {
                field.onChange(
                  newValue ? EquipmentInfoIncludes.Furnace : false,
                );

                unregister("equipmentInfo.Furnace.tempRise.value1");
                unregister("equipmentInfo.Furnace.tempRise.value2");
                unregister("equipmentInfo.Furnace.ratedOutput");
                unregister("equipmentInfo.Furnace.Phase");
                unregister("equipmentInfo.Furnace.NominalVoltage");
              }}
            />
          );
        }}
      />
      {includesFurnace ? (
        <Controller
          name="equipmentInfo.System.furnaceUnitType"
          render={({ field, fieldState }) => (
            <SelectField
              ref={field.ref}
              isFullWidth
              required
              fieldSize="small"
              label="Furnace Type"
              margin="dense"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              name={field.name}
              value={field.value ?? ""}
              defaultValue={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            >
              {createOptionsFromEnum(FurnaceUnitType).map((option) => (
                <SelectItem key={option.label} value={option.value.toString()}>
                  {option.value}
                </SelectItem>
              ))}
            </SelectField>
          )}
        />
      ) : null}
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
            {createOptionsFromEnum(EquipmentInfoSytemFrequency).map(
              (option) => (
                <SelectItem key={option.label} value={option.value.toString()}>
                  {option.value}
                </SelectItem>
              ),
            )}
          </SelectField>
        )}
      />
      <Controller
        name="equipmentInfo.System.blowerType"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            label="Blower Type"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            name={field.name}
            value={field.value ?? ""}
            defaultValue={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {createOptionsFromEnum(EquipmentInfoBlowerType).map((option) => (
              <SelectItem key={option.label} value={option.value.toString()}>
                {option.value}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      <Controller
        name="equipmentInfo.System.blowerVoltage"
        render={({ field, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            fieldSize="small"
            label="Blower Voltage"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            name={field.name}
            value={field.value ?? ""}
            defaultValue={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {createOptionsFromEnum(EquipmentInfoIfmVoltage).map((option) => (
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
    </Fragment>
  );
}
