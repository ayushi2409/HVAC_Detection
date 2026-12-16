"use client";

import {
  makeHumanReadableString,
  severityConditionMap,
} from "@nclarity/shared";
import { Badge, Button, LabeledSectionNext } from "@nclarity/ui";
import {
  RuleAlertSeverity,
  RuleSetModifier,
  RuleSetValue,
} from "@nclarityai/contracts";
import { useParams, useRouter } from "next/navigation";
import { Fragment } from "react";

import { getRuleDefinition, ruleIndicator } from "../helpers/getRuleDefinition";
import { useGetRuleDetailQuery } from "../hooks/customInsights.queries";
import { LoadingInsight } from "./loading";

function getLabel(input: {
  index: number;
  length: number;
  setModifier: string;
  conditionalOperator: string;
}) {
  const setModifier =
    input.setModifier === RuleSetModifier.AllOf ? "all of" : "any of";
  const conditionalOperation =
    input.conditionalOperator === "AND" ? "and" : "or";

  if (input.length === 1 || input.index === 0) {
    return `If ${setModifier} the following are true`;
  }

  return `${conditionalOperation} if ${setModifier} the conditions in ${
    input.index + 1
  }${ruleIndicator(input.index + 1)} set are true`;
}

export function RuleDetailFeature() {
  const router = useRouter();
  const { ruleId } = useParams<{ ruleId: string }>();
  const ruleQuery = useGetRuleDetailQuery(ruleId);

  if (ruleQuery.isLoading) {
    return <LoadingInsight />;
  }

  if (!ruleQuery.data) {
    return <div>Rule not found</div>;
  }

  const rule = ruleQuery.data;

  return (
    <Fragment>
      <div className="mb-8 flex justify-between">
        <h1 className="leading-1 my-0 text-5xl font-bold">{rule.alert.name}</h1>

        <div>
          <Button
            size="medium"
            className="min-w-[200px]"
            onClick={() => {
              router.push(`/insights/${rule.id}/edit`);
            }}
          >
            Edit Insight
          </Button>
        </div>
      </div>
      <div className="rounded-lg bg-white p-4 pt-8 shadow-md">
        {rule.sets.map((set: RuleSetValue, index) => (
          <LabeledSectionNext
            key={set.id}
            label={getLabel({
              index,
              length: rule.sets.length,
              setModifier: set.setModifier,
              conditionalOperator: rule.conditionalOperator,
            })}
          >
            {set.groups.map((groupItem) => (
              <p key={groupItem.id} className="mb-0 text-base">
                {getRuleDefinition(groupItem)}
              </p>
            ))}
          </LabeledSectionNext>
        ))}
        {rule.frequency ? (
          <LabeledSectionNext label="and occur at least">
            <div className="flex items-center justify-start">
              <p className="my-2 text-base text-neutral-700">
                {`${rule.frequency?.times} times in ${
                  rule.frequency?.operator === "Last" ? "the" : ""
                } ${rule.frequency?.operator?.toLowerCase()} ${
                  rule.frequency?.duration
                } ${rule.frequency?.durationType}`}
              </p>
            </div>
          </LabeledSectionNext>
        ) : null}
        <LabeledSectionNext label="...then, trigger the following alert">
          <div className="flex items-center justify-start">
            <h2 className="m-0 font-bold">{rule.alert.name}</h2>
            <Badge
              className="ml-4"
              color={
                severityConditionMap[
                  (rule.alert?.severity ??
                    RuleAlertSeverity.General) as keyof typeof severityConditionMap
                ]
              }
            >
              {makeHumanReadableString(rule.alert.severity)}
            </Badge>
          </div>
          <p className="my-1">
            Alert Type:{" "}
            <b>
              {rule.isCbmEnabled ? "Condition Based Maintenance" : "Standard"}
            </b>
          </p>
          <p className="my-1">
            Recommended Action:{" "}
            <b>{makeHumanReadableString(rule.alert.dispatcherAction)}</b>
          </p>
          <hr className="my-4 border-0 border-t border-solid border-gray-200" />
          <h3 className="my-4 text-base font-bold">Recommendations</h3>
          <p className="my-2 text-base text-neutral-700">
            {rule.alert.recommendations}
          </p>
        </LabeledSectionNext>
      </div>
    </Fragment>
  );
}
