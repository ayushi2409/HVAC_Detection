"use client";

import {
  Button,
  LabeledSectionNext,
  SelectField,
  SelectItem,
  TextButton,
} from "@nclarity/ui";
import { ConditionalOperator, RuleSetModifier } from "@nclarityai/contracts";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";

import { CyclesForm } from "@/app/(private)/insights/_core/components/cycles";
import {
  RuleCreationValidationSchema,
  defaultFrequencyValues,
} from "@/app/(private)/insights/_core/validations";
import { ruleIndicator } from "../helpers/getRuleDefinition";
import { initialSetValue } from "../hooks/useCustomInsightsModal";
import { CustomInsightsGroupForm } from "./group";

export function CustomInsightsSetForm() {
  const form = useFormContext<RuleCreationValidationSchema>();

  const shouldDisableCycleButton = form.watch("frequency") !== null;
  const sets = useFieldArray<RuleCreationValidationSchema>({
    name: "sets",
  });
  const conditionalOperator =
    form.watch("conditionalOperator") === "AND" ? "and" : "or";

  const getLabel = (index: number, length: number) => {
    const setModifier =
      form.watch(`sets.${index}.setModifier`) === RuleSetModifier.AllOf
        ? "all of"
        : "any of";

    if (length === 1 || index === 0) {
      return `If ${setModifier} the following conditions are true`;
    }

    return `${conditionalOperator} if ${setModifier} the conditions in ${
      index + 1
    }${ruleIndicator(index + 1)} set are true`;
  };

  return (
    <div className="space-y-6">
      {sets.fields.length > 1 ? (
        <Controller<RuleCreationValidationSchema>
          name="conditionalOperator"
          render={({ field, fieldState, formState }) => (
            <SelectField
              ref={field.ref}
              required
              label="Set conditional operator"
              fieldSize="small"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              defaultValue={formState.defaultValues?.conditionalOperator}
              className="-mt-8 mb-4 min-w-[180px] max-w-[200px]"
              name={field.name}
              value={field.value as string}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            >
              {[ConditionalOperator.AND, ConditionalOperator.OR].map((item) => (
                <SelectItem key={item} value={item}>
                  {item === ConditionalOperator.AND ? "And" : "Or"}
                </SelectItem>
              ))}
            </SelectField>
          )}
        />
      ) : null}
      {sets.fields.map((field, index, arr) => (
        <LabeledSectionNext
          key={field.id}
          marginless
          label={getLabel(index, arr.length)}
        >
          <CustomInsightsGroupForm setIndex={index}>
            {index > 0 ? (
              <TextButton variant="danger" onClick={() => sets.remove(index)}>
                Remove set
              </TextButton>
            ) : null}
          </CustomInsightsGroupForm>
        </LabeledSectionNext>
      ))}
      <CyclesForm />
      <div className="flex space-x-4">
        <Button
          onClick={() => {
            sets.append(initialSetValue);
          }}
        >
          Add Set
        </Button>
        <Button
          disabled={shouldDisableCycleButton}
          onClick={() => {
            form.setValue("frequency", defaultFrequencyValues);
          }}
        >
          Add cycle
        </Button>
      </div>
    </div>
  );
}
