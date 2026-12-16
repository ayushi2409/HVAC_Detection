import { SelectField, SelectItem } from "@nclarity/ui";
import {
  CalculatedLiquidLineCktBasedLabelKeys,
  CalculatedSuctionLineValuesCktBasedLabelKeys,
  TelemetryDataCircuits,
} from "@nclarityai/contracts";
import React, { useId } from "react";
import {
  Controller,
  ControllerFieldState,
  ControllerRenderProps,
  UseFormStateReturn,
} from "react-hook-form";

import { RuleCreationValidationSchema } from "@/app/(private)/insights/_core/validations";
import { calculatedValueOptions } from "./options";
import type { LabelInputRendererProps } from "./types";

type CktBasedLabels =
  | CalculatedLiquidLineCktBasedLabelKeys
  | CalculatedSuctionLineValuesCktBasedLabelKeys;
const cktBasedLabels: CktBasedLabels[] = [
  "SLCSuperHeat",
  "LLCSubCooling",
  "SLCSatTemp",
  "LLCSatTemp",
];

const circuitOptions: {
  label: string;
  value: TelemetryDataCircuits;
}[] = [
  {
    label: "Circuit 1",
    value: 1,
  },
  {
    label: "Circuit 2",
    value: 2,
  },
  {
    label: "Circuit 3",
    value: 3,
  },
  {
    label: "Circuit 4",
    value: 4,
  },
];

type CalculatedTextFieldProps = {
  field: ControllerRenderProps<RuleCreationValidationSchema>;
  fieldState: ControllerFieldState;
  // eslint-disable-next-line react/no-unused-prop-types
  formState: UseFormStateReturn<RuleCreationValidationSchema>;
  label: string;
};

export function CalculatedValueLabelInput(props: LabelInputRendererProps) {
  const { name } = props;

  return (
    <Controller<RuleCreationValidationSchema>
      name={name}
      render={(renderProps) => {
        const formLabel = renderProps.field.value;

        const isCircuitBased = cktBasedLabels.includes(
          formLabel?.toString().split("-")[0] as CktBasedLabels,
        );

        if (isCircuitBased) {
          return (
            <CalculatedValueLabelCircuitBased {...props} {...renderProps} />
          );
        }

        return <CalculatedValueLabelBase {...props} {...renderProps} />;
      }}
    />
  );
}

function CalculatedValueLabelCircuitBased(props: CalculatedTextFieldProps) {
  const { field, fieldState, label } = props;

  const value = field.value as string;
  const fieldId = useId();
  const newOptions = calculatedValueOptions.map((item) => {
    let newItemValue = item.value;

    if (item.value.includes(value.split("-")[0])) {
      newItemValue = field.value as string;
    }

    return {
      label: item.label,
      value: newItemValue,
    };
  });

  const updateNextValue = (telemetryLabel: string, circuit?: string) => {
    let nextValue = value;
    const nextTelemetryLabel = telemetryLabel.split("-")[0];
    const isNotCktBasedLabel = !cktBasedLabels.includes(
      nextTelemetryLabel as CktBasedLabels,
    );

    if (isNotCktBasedLabel) {
      field.onChange(nextTelemetryLabel);

      return;
    }

    if (!circuit) {
      const currentCircuit = nextValue.split("-")[1];

      nextValue = `${nextTelemetryLabel}-${currentCircuit}`;
    } else {
      nextValue = `${nextTelemetryLabel}-${circuit}`;
    }

    field.onChange(nextValue);
  };

  return (
    <React.Fragment>
      <SelectField
        key={`${fieldId}-calculated-value-label-${value}`}
        ref={field.ref}
        required
        label={label}
        fieldSize="small"
        invalid={Boolean(fieldState.error)}
        helperText={fieldState.error?.message}
        value={value ?? ""}
        defaultValue={value ?? ""}
        name={field.name}
        onBlur={field.onBlur}
        onValueChange={updateNextValue}
      >
        {newOptions.map((item) => (
          <SelectItem
            key={`inputLabelOption-${item.label}-${item.value}`}
            value={item.value}
          >
            {item.label}
          </SelectItem>
        ))}
      </SelectField>
      <SelectField
        required
        label="Circuit"
        fieldSize="small"
        value={value.split("-")[1] ?? "1"}
        invalid={Boolean(fieldState.error)}
        helperText={fieldState.error?.message}
        defaultValue="1"
        onBlur={field.onBlur}
        onValueChange={(circuit) => {
          const telemetryLabel = value.split("-")[0];

          updateNextValue(telemetryLabel, circuit);
        }}
      >
        {circuitOptions.map((item) => (
          <SelectItem
            key={`circuitOption-${item.label}-${item.value}`}
            value={item.value.toString()}
          >
            {item.label}
          </SelectItem>
        ))}
      </SelectField>
    </React.Fragment>
  );
}

function CalculatedValueLabelBase(props: CalculatedTextFieldProps) {
  const { field, fieldState, label } = props;

  return (
    <SelectField
      ref={field.ref}
      required
      className="col-span-3"
      margin="dense"
      fieldSize="small"
      label={label}
      invalid={Boolean(fieldState.error)}
      helperText={fieldState.error?.message}
      defaultValue={(field.value as string) ?? ""}
      name={field.name}
      value={field.value as string}
      onValueChange={field.onChange}
      onBlur={field.onBlur}
    >
      {calculatedValueOptions.map((item) => (
        <SelectItem key={item.value} value={item.value}>
          {item.label}
        </SelectItem>
      ))}
    </SelectField>
  );
}
