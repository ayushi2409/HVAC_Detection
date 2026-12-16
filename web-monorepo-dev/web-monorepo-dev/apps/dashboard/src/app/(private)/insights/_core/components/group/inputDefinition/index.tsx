import { makeHumanReadableString } from "@nclarity/shared";
import { SelectField, SelectItem } from "@nclarity/ui";
import { RuleInputSourceKey } from "@nclarityai/contracts";
import get from "lodash/get";
import React from "react";
import {
  Controller,
  FieldPath,
  useFormContext,
  useWatch,
} from "react-hook-form";

import { RuleCreationValidationSchema } from "@/app/(private)/insights/_core/validations";
import { useGroupInputContext } from "../../../context/context";
import { RuleInputLabelMap, labelInputLookup } from "../labelsDefinitions";

type RenderMode = "input" | "conditionInput";
type PathsReturn = {
  label: FieldPath<RuleCreationValidationSchema>;
  source: FieldPath<RuleCreationValidationSchema>;
  transformerLabel: FieldPath<RuleCreationValidationSchema>;
  transformerSource: FieldPath<RuleCreationValidationSchema>;
};
const paths: Record<
  RenderMode,
  (groupIndex: number, setIndex: number) => PathsReturn
> = {
  input: (groupIndex: number, setIndex: number) => ({
    label: `sets.${setIndex}.groups.${groupIndex}.input.label`,
    source: `sets.${setIndex}.groups.${groupIndex}.input.source`,
    transformerLabel: `sets.${setIndex}.groups.${groupIndex}.input.transformerLabel`,
    transformerSource: `sets.${setIndex}.groups.${groupIndex}.input.transformerSource`,
  }),
  conditionInput: (groupIndex: number, setIndex: number) => ({
    label: `sets.${setIndex}.groups.${groupIndex}.conditionInput.label`,
    source: `sets.${setIndex}.groups.${groupIndex}.conditionInput.source`,
    transformerLabel: `sets.${setIndex}.groups.${groupIndex}.conditionInput.transformerLabel`,
    transformerSource: `sets.${setIndex}.groups.${groupIndex}.conditionInput.transformerSource`,
  }),
};

export function InputDefinition(props: {
  isTransformer?: boolean;
  mode?: RenderMode;
}) {
  const { isTransformer = false, mode = "input" } = props;
  const { setIndex, groupIndex } = useGroupInputContext();

  const form = useFormContext<RuleCreationValidationSchema>();
  const partialPath = paths[mode];
  const sourceFieldPath = partialPath(groupIndex, setIndex).source;
  const labelFieldPath = partialPath(groupIndex, setIndex).label;
  const transformerFieldPath = partialPath(
    groupIndex,
    setIndex,
  ).transformerSource;
  const transformerLabelFieldPath = partialPath(
    groupIndex,
    setIndex,
  ).transformerLabel;

  const selectedFieldPath = isTransformer
    ? transformerFieldPath
    : sourceFieldPath;
  const selectedLabelFieldPath = isTransformer
    ? transformerLabelFieldPath
    : labelFieldPath;

  const source = useWatch<RuleCreationValidationSchema>({
    name: selectedFieldPath,
  });

  const LabelInput =
    labelInputLookup[source as unknown as keyof typeof RuleInputLabelMap];

  let label = "Input Source";

  if (mode === "conditionInput" && !isTransformer) {
    label = "Condition Input Source";
  } else if (mode === "conditionInput" && isTransformer) {
    label = "Condition Transformer Source";
  } else if (isTransformer) {
    label = "Transformer Source";
  }

  let inputLabel = "Input Label";

  if (mode === "conditionInput" && !isTransformer) {
    inputLabel = "Condition Input Label";
  } else if (mode === "conditionInput" && isTransformer) {
    inputLabel = "Condition Transformer Label";
  } else if (isTransformer) {
    inputLabel = "Transformer Label";
  }

  return (
    <React.Fragment>
      <Controller<RuleCreationValidationSchema>
        name={selectedFieldPath}
        render={({ field, fieldState, formState }) => {
          const { onChange, ...fieldProps } = field;

          return (
            <SelectField
              ref={fieldProps.ref}
              required
              className="col-span-3"
              label={label}
              fieldSize="small"
              margin="dense"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              value={fieldProps.value as string}
              name={fieldProps.name}
              defaultValue={
                (get(formState.defaultValues, selectedFieldPath) as string) ??
                ""
              }
              onBlur={fieldProps.onBlur}
              onValueChange={(value) => {
                const fieldNameSplit = selectedFieldPath.split(".");
                // source field name could be either the input or transformer source
                const sourceFieldName =
                  fieldNameSplit.pop() as FieldPath<RuleCreationValidationSchema>;
                // label field name could be either the input or transformer source
                const labelFieldName = selectedLabelFieldPath
                  .split(".")
                  .pop() as FieldPath<RuleCreationValidationSchema>;
                const path = fieldNameSplit.join(
                  ".",
                ) as FieldPath<RuleCreationValidationSchema>;
                const nestedData = form.getValues(path);

                form.setValue(path, {
                  ...nestedData,
                  [sourceFieldName]: value,
                  [labelFieldName]: "",
                });
              }}
            >
              {Object.keys(RuleInputSourceKey).map((item) => (
                <SelectItem key={item} value={item}>
                  {item === "equipmentInfoValue"
                    ? makeHumanReadableString("equipmentInfo")
                    : makeHumanReadableString(item)}
                </SelectItem>
              ))}
            </SelectField>
          );
        }}
      />

      {source ? (
        <LabelInput label={inputLabel} name={selectedLabelFieldPath} />
      ) : null}
    </React.Fragment>
  );
}
