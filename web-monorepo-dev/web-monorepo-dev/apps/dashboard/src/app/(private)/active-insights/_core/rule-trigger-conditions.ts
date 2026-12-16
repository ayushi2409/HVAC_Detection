/**
 * Shapes a `rule_insight` trigger condition for display. The rule that fired
 * comes from `GET v3/alerts/:alertId/history`, not from the insight row.
 */

import {
  RuleSetModifier,
  type CompositeRule,
  type RuleInput,
} from "@nclarityai/contracts";

import {
  getInputDefinition,
  ruleConditionMathOperators,
} from "@/app/(private)/insights/_core/helpers/getRuleDefinition";
import type { AlertHistoryByAlertId } from "@/core/services/alerts.service";

const OPERATOR_SYMBOLS = ruleConditionMathOperators as Record<string, string>;

export type TriggerConditionPart =
  | { kind: "label"; text: string }
  | { kind: "operator"; text: string };

export type TriggerCondition = {
  id: string;
  parts: TriggerConditionPart[];
};

export type TriggerConditionSet = {
  id: string;
  joinLabel: string;
  conditions: TriggerCondition[];
};

export type TriggerConditionRule = {
  conditionalOperatorLabel: string;
  sets: TriggerConditionSet[];
};

function toLabelPart(input: RuleInput): TriggerConditionPart {
  return {
    kind: "label",
    text: getInputDefinition({ input }).replace(/\s+/g, " ").trim(),
  };
}

export function toTriggerCondition(
  group: CompositeRule["sets"][number]["groups"][number],
): TriggerCondition {
  const parts: TriggerConditionPart[] = [
    toLabelPart(group.input),
    {
      kind: "operator",
      text: OPERATOR_SYMBOLS[group.condition] ?? group.condition,
    },
    toLabelPart(group.conditionInput),
  ];

  return { id: group.id, parts };
}

function toTriggerConditionSet(
  set: CompositeRule["sets"][number],
): TriggerConditionSet {
  return {
    id: set.id,
    joinLabel: set.setModifier === RuleSetModifier.AllOf ? "and" : "or",
    conditions: (set.groups ?? []).map(toTriggerCondition),
  };
}

export function getTriggerConditionRule(
  rows: readonly AlertHistoryByAlertId[],
  alertId: string,
): TriggerConditionRule | null {
  const historyRow = rows.find((row) => row.id === alertId);

  if (!historyRow?.rule) {
    return null;
  }

  const sets = (historyRow.rule.sets ?? [])
    .map(toTriggerConditionSet)
    .filter((set) => set.conditions.length > 0);

  if (sets.length === 0) {
    return null;
  }

  return {
    conditionalOperatorLabel:
      historyRow.rule.conditionalOperator === "OR" ? "or" : "and",
    sets,
  };
}
