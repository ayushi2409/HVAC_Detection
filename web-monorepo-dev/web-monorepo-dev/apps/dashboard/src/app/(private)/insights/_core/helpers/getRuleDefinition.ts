import { makeHumanReadableString } from "@nclarity/shared";
import {
  RuleCondition,
  RuleInputSourceKey,
  RuleSetRuleGroupItem,
  TelemetryDataCktBasedLabelsKeys,
  TelemetryDataPhaseBasedLabelsKeys,
} from "@nclarityai/contracts";

import {
  allOptionsLabels,
  calculatedValueOptions,
  circuitOptions,
  cktBasedLabels,
  equipmentInfoOptions,
  phaseBasedLabels,
  phaseOptions,
  targetPressureOptions,
  telemetryLabels,
} from "../components/group/labelsDefinitions/options";

export const ruleConditionMathOperators: Record<keyof RuleCondition, string> = {
  EqualTo: "=",
  NotEqualTo: "≠",
  IsGreaterThan: ">",
  IsLessThan: "<",
  IsGreaterThanOrEqualTo: ">=",
  IsLessThanOrEqualTo: "<=",
  IsBetween: "∈",
  IsNotBetween: "∉",
  SumOf: "+",
  SubtractOf: "-",
  MultiplyOf: "x",
  DivideOf: "/",
};

const labelsHumanReadable: Record<string, string> = {
  ...(() =>
    telemetryLabels.reduce((acc, current) => {
      if (current.value === "volts-1" || current.value === "amps-1") {
        const label = current.value.split("-")[0];

        return {
          ...acc,
          [label]: current.label,
        };
      }

      return {
        ...acc,
        [current.value]: current.label,
      };
    }, {}))(),
  ...(() =>
    equipmentInfoOptions.reduce(
      (acc, current) => ({
        ...acc,
        [current.value]: current.label,
      }),
      {},
    ))(),
  ...(() =>
    calculatedValueOptions.reduce(
      (acc, current) => ({
        ...acc,
        [current.value]: current.label,
      }),
      {},
    ))(),
  ...(() =>
    targetPressureOptions.reduce((acc, current) => ({
      ...acc,
      [current.value]: current.label,
    })))(),
  customValue: "",
};

export function getRuleDefinition(groupItem: RuleSetRuleGroupItem) {
  let str = ``;

  // build the input side of the rule
  str += getInputDefinition(groupItem);

  // add the condition
  str += ` ${
    ruleConditionMathOperators[groupItem.condition as keyof RuleCondition] ||
    groupItem.condition
  }`;

  // build the condition input side of the rule
  str += getInputDefinition({
    input: groupItem.conditionInput,
  });

  return str;
}

export function getShortRuleDefinition(groupItem: RuleSetRuleGroupItem) {
  let str = ``;

  // build the input side of the rule
  str += getShortInputDefinition(groupItem);

  // add the condition
  str += ` ${
    ruleConditionMathOperators[groupItem.condition as keyof RuleCondition] ||
    groupItem.condition
  }`;
  // build the condition input side of the rule
  str += getShortInputDefinition({
    input: groupItem.conditionInput,
  });

  return str;
}

export function getInputDefinition(groupItem: {
  input: RuleSetRuleGroupItem["input"];
}) {
  let str = "";

  if (groupItem.input.source === RuleInputSourceKey.CustomValue) {
    str += ` ${makeHumanReadableString(groupItem.input.label.toString())}`;
  } else {
    const inputLabel = groupItem.input.label.toString();
    const baseKey = inputLabel.split("-")[0];

    const isCktBased = cktBasedLabels.includes(
      baseKey as TelemetryDataCktBasedLabelsKeys,
    );
    const isPhaseBased = phaseBasedLabels.includes(
      baseKey as TelemetryDataPhaseBasedLabelsKeys,
    );

    // To prevent an undefined label, use `${baseKey}-1` if `inputLabel` follows the pattern `telemetryKey-2+`,
    // This ensures that telemetry keys with suffixes `-2` or higher default to their `-1` variant if available
    let label =
      labelsHumanReadable[inputLabel] ||
      labelsHumanReadable[`${baseKey}-1`] ||
      labelsHumanReadable[baseKey] ||
      inputLabel;

    if (isCktBased) {
      label += ` on ${
        circuitOptions.find(
          (option) => option.value === parseInt(inputLabel.split("-")[1], 10),
        )?.label
      }`;
    } else if (isPhaseBased) {
      label += ` on ${
        phaseOptions.find((option) => option.value === inputLabel.split("-")[1])
          ?.label
      }`;
    }

    str += ` ${makeHumanReadableString(label)}`;
  }

  if (groupItem.input.transformer && groupItem.input.transformerLabel) {
    str += ` ${ruleConditionMathOperators[groupItem.input.transformer]}`;

    if (groupItem.input.transformerSource === RuleInputSourceKey.CustomValue) {
      str += ` ${makeHumanReadableString(
        groupItem.input.transformerLabel.toString(),
      )}`;
    } else {
      const inputLabel = groupItem.input.transformerLabel.toString();
      const baseKey = inputLabel.split("-")[0];

      const isCktBased = cktBasedLabels.includes(
        baseKey as TelemetryDataCktBasedLabelsKeys,
      );
      const isPhaseBased = phaseBasedLabels.includes(
        baseKey as TelemetryDataPhaseBasedLabelsKeys,
      );

      let label =
        labelsHumanReadable[inputLabel] ||
        labelsHumanReadable[`${baseKey}-1`] ||
        labelsHumanReadable[baseKey] ||
        inputLabel;

      if (isCktBased) {
        label += ` on ${
          circuitOptions.find(
            (option) => option.value === parseInt(inputLabel.split("-")[1], 10),
          )?.label
        }`;
      } else if (isPhaseBased) {
        label += ` on ${
          phaseOptions.find(
            (option) => option.value === inputLabel.split("-")[1],
          )?.label
        }`;
      }

      str += ` the value of ${makeHumanReadableString(label)}`;
    }
  }

  return str;
}

function getShortInputDefinition(groupItem: {
  input: RuleSetRuleGroupItem["input"];
}) {
  let str = "";

  if (groupItem.input.source === RuleInputSourceKey.CustomValue) {
    str += ` ${makeHumanReadableString(groupItem.input.label.toString())}`;
  } else {
    const inputLabel = groupItem.input.label.toString();

    str += ` ${
      allOptionsLabels.find((label) => label.value === inputLabel)?.label ||
      inputLabel
    }`;
  }

  if (groupItem.input.transformer && groupItem.input.transformerLabel) {
    str += ` ${ruleConditionMathOperators[groupItem.input.transformer]}`;

    if (groupItem.input.transformerSource === RuleInputSourceKey.CustomValue) {
      str += ` ${groupItem.input.transformerLabel}`;
    } else {
      const inputLabel =
        allOptionsLabels.find(
          (label) => label.value === groupItem.input.transformerLabel,
        )?.label || groupItem.input.transformerLabel;

      str += ` ${inputLabel}`;
    }
  }

  return str;
}

export function ruleIndicator(value: number) {
  const i = Math.abs(value);

  const cent = i % 100;

  if (cent >= 10 && cent <= 20) {
    return "th";
  }

  const dec = i % 10;

  if (dec === 1) {
    return "st";
  }

  if (dec === 2) {
    return "nd";
  }

  if (dec === 3) {
    return "rd";
  }

  return "th";
}
