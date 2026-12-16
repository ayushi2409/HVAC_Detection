import { DeviceStateBasedValueKeys } from "@nclarityai/contracts";
import React from "react";
import { FieldPath } from "react-hook-form";

import {
  CalculatedValueLabelKeys,
  RuleCreationValidationSchema,
  RuleValueEquipmentInfoValueKeys,
  RuleValueTargetValueKeys,
  RuleValueTelemetryValueKeys,
} from "@/app/(private)/insights/_core/validations";
import { CalculatedValueLabelInput } from "./CalculatedValueLabelInput";
import { CustomValueInput } from "./CustomValueInput";
import { DerivedStateLabelInput } from "./DerivedStateValueInput";
import { EquipmentInfoLabelInput } from "./EquipmentInfoLabelInput";
import { TargetValueLabelInput } from "./TargetValueLabelInput";
import { TelemetryValueInput } from "./TelemetryLabelInput";

export const RuleInputLabelMap = {
  TelemetryValue: RuleValueTelemetryValueKeys,
  CalculatedValue: CalculatedValueLabelKeys,
  TargetValue: RuleValueTargetValueKeys,
  EquipmentInfoValue: RuleValueEquipmentInfoValueKeys,
  TimeSensitiveValue: DeviceStateBasedValueKeys,
  CustomValue: [],
} as const;

export type LabelInputRendererProps = {
  name: FieldPath<RuleCreationValidationSchema>;
  label: string;
};

// eslint-disable-next-line react-refresh/only-export-components
export const labelInputLookup: Record<
  keyof typeof RuleInputLabelMap,
  React.FunctionComponent<LabelInputRendererProps>
> = {
  TelemetryValue: TelemetryValueInput,
  CalculatedValue: CalculatedValueLabelInput,
  CustomValue: CustomValueInput,
  EquipmentInfoValue: EquipmentInfoLabelInput,
  TargetValue: TargetValueLabelInput,
  TimeSensitiveValue: DerivedStateLabelInput,
};
