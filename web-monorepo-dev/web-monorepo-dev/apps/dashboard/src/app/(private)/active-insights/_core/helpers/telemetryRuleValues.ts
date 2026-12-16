import {
  CompositeRule,
  EquipmentProfile,
  TSDB,
  xEquipmentProfiles,
} from "@nclarityai/contracts";

import { getShortRuleDefinition } from "@/app/(private)/insights/_core/helpers/getRuleDefinition";
import { findRelevantData } from "./ruleInputValues";
import { valueRenderer } from "./telemetryLabels";

type EquipmentProfileLike =
  | xEquipmentProfiles.EquipmentProfile
  | EquipmentProfile
  | undefined;

export type TelemetryRuleValue = {
  label: string;
  value: number | undefined;
};

export type TelemetryRuleGroup = {
  id: string;
  ruleText: string;
  values: TelemetryRuleValue[];
};

export function buildTelemetryRuleGroups(params: {
  rule: CompositeRule;
  telemetry: TSDB.QlTelemetryRecord;
  equipmentProfile: EquipmentProfileLike;
}): TelemetryRuleGroup[] {
  const { rule, telemetry, equipmentProfile } = params;
  const groups: TelemetryRuleGroup[] = [];

  rule.sets?.forEach((set) => {
    set.groups?.forEach((group) => {
      let values: Record<string, number | undefined> = {
        ...findRelevantData(group.input, telemetry, equipmentProfile),
        ...findRelevantData(group.conditionInput, telemetry, equipmentProfile),
      };

      if (group.input.transformer) {
        values = {
          ...values,
          ...findRelevantData(
            {
              label: group.input.transformerLabel,
              source: group.input.transformerSource,
            },
            telemetry,
            equipmentProfile,
          ),
        };
      }

      if (group.conditionInput.transformer) {
        values = {
          ...values,
          ...findRelevantData(
            {
              label: group.conditionInput.transformerLabel,
              source: group.conditionInput.transformerSource,
            },
            telemetry,
            equipmentProfile,
          ),
        };
      }

      groups.push({
        id: group.id,
        ruleText: getShortRuleDefinition(group),
        values: Object.entries(values).map(([label, value]) => ({
          label,
          value,
        })),
      });
    });
  });

  return groups;
}

export function resolveTelemetryDisplayValue(params: {
  label: string;
  value: number | undefined;
  telemetry: TSDB.QlTelemetryRecord;
}): string {
  const { label, value, telemetry } = params;
  const key = label.split("-")[0];
  const readTelemetry = (field: string) =>
    telemetry[field as keyof TSDB.QlTelemetryRecord] as number | undefined;

  if (key === "deltaT" || key === "deltaH") {
    const resolved = readTelemetry(`${label}f`) ?? readTelemetry(label);

    return resolved === undefined ? "—" : resolved.toLocaleString();
  }

  if (key === "SLCSuperHeat" || key === "LLCSubCooling") {
    const resolved = readTelemetry(label);

    return resolved === undefined ? "—" : resolved.toLocaleString();
  }

  return valueRenderer(value);
}
