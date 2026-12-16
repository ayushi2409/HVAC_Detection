"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import {
  LabeledSectionNext,
  SelectField,
  SelectItem,
  TextButton,
} from "@nclarity/ui";
import { RuleCondition, RuleSetModifier } from "@nclarityai/contracts";
import { Fragment } from "react";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";

import { RuleCreationValidationSchema } from "@/app/(private)/insights/_core/validations";
import { GroupInputContext } from "../../context/context";
import { initialGroupValue } from "../../hooks/useCustomInsightsModal";
import { GroupInput } from "./input/groupInput";

export function CustomInsightsGroupForm(props: {
  setIndex: number;
  children: React.ReactNode;
}) {
  const { setIndex, children } = props;
  const form = useFormContext<RuleCreationValidationSchema>();
  const groups = useFieldArray<RuleCreationValidationSchema>({
    name: `sets.${setIndex}.groups`,
  });

  return (
    <Fragment>
      <div className="flex flex-row items-center justify-between gap-4">
        <Controller<RuleCreationValidationSchema>
          name={`sets.${setIndex}.setModifier`}
          render={({ field, fieldState, formState }) => (
            <SelectField
              ref={field.ref}
              required
              label="Subset Operator"
              fieldSize="small"
              margin="dense"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              defaultValue={formState.defaultValues?.sets?.[0]?.setModifier}
              className="mb-4 min-w-[180px] max-w-[200px]"
              name={field.name}
              value={field.value as string}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            >
              <SelectItem value={RuleSetModifier.AllOf}>All of</SelectItem>
              <SelectItem value={RuleSetModifier.AnyOf}>Any of</SelectItem>
            </SelectField>
          )}
        />
        <div className="flex flex-row items-center justify-end space-x-4">
          {children}
        </div>
      </div>
      {groups.fields.map((field, index) => (
        <div key={field.id} className="mb-8 border-none last-of-type:mb-8">
          <LabeledSectionNext
            marginless
            label={`Condition ${index + 1}`}
            className="grid grid-cols-12 gap-2"
          >
            <div className="col-span-12 flex justify-end">
              {index > 0 ? (
                <TextButton
                  variant="danger"
                  size="small"
                  onClick={() => groups.remove(index)}
                >
                  Remove this condition
                </TextButton>
              ) : null}
            </div>
            <GroupInputContext.Provider value={{ groupIndex: index, setIndex }}>
              <div className="col-span-12">
                <GroupInput />
              </div>
              <div className="col-span-3">
                <Controller<RuleCreationValidationSchema>
                  name={`sets.${setIndex}.groups.${index}.condition`}
                  render={({ field, fieldState }) => (
                    <SelectField
                      ref={field.ref}
                      required
                      label="Condition"
                      fieldSize="small"
                      margin="dense"
                      invalid={Boolean(fieldState.error)}
                      helperText={fieldState.error?.message}
                      name={field.name}
                      value={field.value as string}
                      defaultValue={
                        form.formState.defaultValues?.sets?.[0]?.groups?.[index]
                          ?.condition
                      }
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                    >
                      {Object.keys(RuleCondition).map((item) => (
                        <SelectItem key={item} value={item}>
                          {makeHumanReadableString(item)}
                        </SelectItem>
                      ))}
                    </SelectField>
                  )}
                />
              </div>
              <div className="col-span-12">
                <GroupInput mode="conditionInput" />
              </div>
            </GroupInputContext.Provider>
          </LabeledSectionNext>
        </div>
      ))}
      <TextButton
        variant="outlined"
        onClick={() => groups.append(initialGroupValue)}
      >
        Add Condition
      </TextButton>
    </Fragment>
  );
}
