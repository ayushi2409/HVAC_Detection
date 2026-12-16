import {
  EquipmentProfile,
  RuleInput,
  RuleInputSourceKey,
  TSDB,
  ruleValueEquipmentInfoValueKeysMap,
  xEquipmentProfiles,
} from "@nclarityai/contracts";
import { get } from "lodash";

export type NullishPartial<T> = {
  [P in keyof T]?: T[P] | undefined | null;
};

/**
 * Resolves a rule input to the value(s) it was evaluated against: telemetry
 * measures come from the trip's telemetry record, equipment-info inputs from
 * the equipment profile, and custom values contribute nothing.
 */
export function findRelevantData(
  input: NullishPartial<RuleInput>,
  telemetryData: TSDB.QlTelemetryRecord,
  equipmentProfile:
    | xEquipmentProfiles.EquipmentProfile
    | EquipmentProfile
    | undefined,
): Record<string, number | undefined> {
  const relevantData: Record<string, number | undefined> = {};
  const source = input.source;

  if (!input.label) {
    return relevantData;
  }

  switch (source) {
    case RuleInputSourceKey.TelemetryValue:
    case RuleInputSourceKey.TargetValue:
    case RuleInputSourceKey.CalculatedValue:
    case RuleInputSourceKey.TimeSensitiveValue: {
      const telemetryValue =
        telemetryData[input.label as keyof typeof telemetryData];

      if (telemetryValue) {
        relevantData[input.label] = telemetryValue as number;
      }

      const aggregated = getAllOrAny(input.label!, telemetryData);

      return {
        ...relevantData,
        ...aggregated,
      };
    }

    case RuleInputSourceKey.CustomValue: {
      return relevantData;
    }

    case RuleInputSourceKey.EquipmentInfoValue: {
      const path =
        ruleValueEquipmentInfoValueKeysMap[
          input.label as keyof typeof ruleValueEquipmentInfoValueKeysMap
        ];

      const equipmentInfoValue = get(equipmentProfile, path);

      if (equipmentInfoValue) {
        relevantData[input.label] = equipmentInfoValue as number;
      }

      return relevantData;
    }

    default:
      return relevantData;
  }
}

/** An `-all`/`-any` measure covers every circuit, so expand it to each one. */
export function getAllOrAny(
  label: string,
  telemetry: TSDB.QlTelemetryRecord,
): Record<string, number> {
  if (label.includes("-all") || label.includes("-any")) {
    const measure = label.split("-")[0];

    return {
      [`${measure}-1`]: telemetry[
        `${measure}-1` as keyof TSDB.QlTelemetryRecord
      ] as number,
      [`${measure}-2`]: telemetry[
        `${measure}-2` as keyof TSDB.QlTelemetryRecord
      ] as number,
      [`${measure}-3`]: telemetry[
        `${measure}-3` as keyof TSDB.QlTelemetryRecord
      ] as number,
    };
  }

  return {};
}
