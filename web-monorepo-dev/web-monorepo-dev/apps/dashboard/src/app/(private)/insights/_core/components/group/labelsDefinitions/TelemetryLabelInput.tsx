import { SelectField, SelectItem } from "@nclarity/ui";
import {
  TelemetryDataCktBasedLabelsKeys,
  TelemetryDataPhaseBasedLabelsKeys,
} from "@nclarityai/contracts";
import { get } from "lodash";
import { Fragment, useId } from "react";
import {
  Controller,
  ControllerFieldState,
  ControllerRenderProps,
  UseFormStateReturn,
} from "react-hook-form";

import { RuleCreationValidationSchema } from "@/app/(private)/insights/_core/validations";
import {
  circuitOptions,
  cktBasedLabels,
  phaseBasedLabels,
  phaseOptions,
  telemetryLabels,
} from "./options";
import type { LabelInputRendererProps } from "./types";

type RendererProps = {
  field: ControllerRenderProps<RuleCreationValidationSchema>;
  fieldState: ControllerFieldState;
  // eslint-disable-next-line react/no-unused-prop-types
  formState: UseFormStateReturn<RuleCreationValidationSchema>;
} & LabelInputRendererProps;

export function TelemetryValueInput(props: LabelInputRendererProps) {
  const { name } = props;

  return (
    <Controller<RuleCreationValidationSchema>
      name={name}
      render={(renderProps) => {
        const formLabel = renderProps.field.value;

        const isCircuitBased = cktBasedLabels.includes(
          formLabel
            ?.toString()
            .split("-")[0] as TelemetryDataCktBasedLabelsKeys,
        );

        const isPhaseBased = phaseBasedLabels.includes(
          formLabel
            ?.toString()
            .split("-")[0] as TelemetryDataPhaseBasedLabelsKeys,
        );

        if (isPhaseBased) {
          return <PhaseBasedTelemetryLabelInput {...props} {...renderProps} />;
        }

        if (isCircuitBased) {
          return (
            <CircuitBasedTelemetryLabelInput {...props} {...renderProps} />
          );
        }

        return <TelemetryLabelInput {...props} {...renderProps} />;
      }}
    />
  );
}

function CircuitBasedTelemetryLabelInput(props: RendererProps) {
  const { field, fieldState, label } = props;
  const fieldId = useId();
  const value = field.value as string;
  const newOptions = telemetryLabels.map((item) => {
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
      nextTelemetryLabel as TelemetryDataCktBasedLabelsKeys,
    );

    if (isNotCktBasedLabel) {
      field.onChange(`${nextTelemetryLabel}-1`);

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
    <Fragment>
      <SelectField
        key={`${fieldId}-telemetry-label-${value}`}
        ref={field.ref}
        required
        className="col-span-3"
        margin="dense"
        label={label}
        fieldSize="small"
        invalid={Boolean(fieldState.error)}
        helperText={fieldState.error?.message}
        value={value}
        name={field.name}
        defaultValue={value ?? ""}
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
        className="col-span-3"
        margin="dense"
        label="Circuit"
        fieldSize="small"
        defaultValue={value.split("-")[1] ?? "1"}
        invalid={Boolean(fieldState.error)}
        helperText={fieldState.error?.message}
        onValueChange={(circuit: string) => {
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
    </Fragment>
  );
}

function PhaseBasedTelemetryLabelInput(props: RendererProps) {
  const { field, fieldState, label } = props;
  const fieldId = useId();
  const value = field.value as string;
  const newOptions = telemetryLabels.map((item) => {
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
    const isNotPhaseBasedLabel = !phaseBasedLabels.includes(
      nextTelemetryLabel as TelemetryDataPhaseBasedLabelsKeys,
    );

    if (isNotPhaseBasedLabel) {
      field.onChange(`${nextTelemetryLabel}-1`);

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
    <Fragment>
      <SelectField
        key={`${fieldId}-telemetry-label-${value}`}
        ref={field.ref}
        required
        className="col-span-3"
        margin="dense"
        fieldSize="small"
        label={label}
        invalid={Boolean(fieldState.error)}
        helperText={fieldState.error?.message}
        value={(field.value as string) ?? ""}
        defaultValue={value ?? ""}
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
        ref={field.ref}
        required
        className="col-span-3"
        margin="dense"
        label="Line"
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
        {phaseOptions.map((item) => (
          <SelectItem
            key={`circuitOption-${item.label}-${item.value}`}
            value={item.value}
          >
            {item.label}
          </SelectItem>
        ))}
      </SelectField>
    </Fragment>
  );
}

function TelemetryLabelInput(props: RendererProps) {
  const { field, fieldState, label, formState } = props;

  return (
    <SelectField
      ref={field.ref}
      required
      className="col-span-3"
      margin="dense"
      label={label}
      fieldSize="small"
      invalid={Boolean(fieldState.error)}
      helperText={fieldState.error?.message}
      name={field.name}
      value={field.value as string}
      defaultValue={
        (field.value as string) ??
        (get(formState.defaultValues, field.name) as string) ??
        ""
      }
      onValueChange={field.onChange}
      onBlur={field.onBlur}
    >
      {telemetryLabels.map((item) => (
        <SelectItem
          key={`inputLabelOption-${item.label}-${item.value}`}
          value={item.value}
        >
          {item.label}
        </SelectItem>
      ))}
    </SelectField>
  );
}
