"use client";

import { SelectField, SelectItem } from "@nclarity/ui";
import {
  RuleInputSourceKey,
  RuleTransformerKeyword,
} from "@nclarityai/contracts";
import React from "react";
import {
  Controller,
  FieldPath,
  useFormContext,
  useWatch,
} from "react-hook-form";

import { RuleCreationValidationSchema } from "@/app/(private)/insights/_core/validations";
import { useGroupInputContext } from "../../../context/context";
import { InputDefinition } from "../inputDefinition";

type GroupInputProps = React.PropsWithChildren<{
  mode?: "conditionInput" | "input";
}>;

const transformerOptions: {
  label: string;
  value: (typeof RuleTransformerKeyword)[keyof typeof RuleTransformerKeyword];
}[] = [
  {
    label: "Plus",
    value: "SumOf",
  },
  {
    label: "Minus",
    value: "SubtractOf",
  },
  {
    label: "Multiply",
    value: "MultiplyOf",
  },
  {
    label: "Divide",
    value: "DivideOf",
  },
];

export function GroupInput(props: GroupInputProps) {
  const { mode = "input" } = props;
  const { groupIndex, setIndex } = useGroupInputContext();
  const { watch } = useFormContext<RuleCreationValidationSchema>();
  const transformerFieldName: FieldPath<RuleCreationValidationSchema> = `sets.${setIndex}.groups.${groupIndex}.${mode}.transformer`;
  const transformer = watch(transformerFieldName);
  const inputSource = useWatch<RuleCreationValidationSchema>({
    name: `sets.${setIndex}.groups.${groupIndex}.${mode}.source`,
  });

  const shouldAddTransformation = Boolean(transformer);
  const shouldDisableTransformation =
    inputSource === RuleInputSourceKey.TimeSensitiveValue;

  return (
    <div className="grid grid-cols-12 gap-2">
      <InputDefinition mode={mode} />
      <Controller<RuleCreationValidationSchema>
        name={transformerFieldName}
        render={({ field, fieldState, formState }) => (
          <SelectField
            ref={field.ref}
            className="col-span-3"
            fieldSize="small"
            label="Transformer"
            margin="dense"
            disabled={shouldDisableTransformation}
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            value={field.value as string}
            name={field.name}
            defaultValue={
              formState.defaultValues?.sets?.[0]?.groups?.[groupIndex]?.[mode]
                ?.transformer ?? ""
            }
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {transformerOptions.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      {shouldAddTransformation ? (
        <InputDefinition isTransformer mode={mode} />
      ) : null}
    </div>
  );
}
