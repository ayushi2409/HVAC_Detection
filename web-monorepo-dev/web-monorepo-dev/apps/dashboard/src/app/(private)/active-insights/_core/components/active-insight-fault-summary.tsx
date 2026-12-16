"use client";

import {
  Bars3BottomLeftIcon,
  ChatBubbleLeftRightIcon,
  CodeBracketIcon,
} from "@heroicons/react/24/outline";
import { useState } from "react";

import {
  CollapsibleFaultSection,
  FaultListItems,
} from "./active-insight-detail";
import { PillTabs, panelId, tabId, type TabConfig } from "./pill-tabs";

type FaultTabId = "summary" | "trigger" | "feedback";

const ID_PREFIX = "fault-summary";

type ActiveInsightFaultSummaryProps = {
  faultTypeHeading: string;
  description: string;
  possibleCauses: string[];
  recommendedChecks: string[];
  technicalExplanation: string;
  showTriggerCondition: boolean;
  feedbackText: string;
};

export function ActiveInsightFaultSummary(
  props: ActiveInsightFaultSummaryProps,
) {
  const {
    faultTypeHeading,
    description,
    possibleCauses,
    recommendedChecks,
    technicalExplanation,
    showTriggerCondition,
    feedbackText,
  } = props;

  const [activeTab, setActiveTab] = useState<FaultTabId>("summary");

  const faultTabs: TabConfig<FaultTabId>[] = [
    { id: "summary", label: "Summary", icon: Bars3BottomLeftIcon },
    ...(showTriggerCondition
      ? [
          {
            id: "trigger" as const,
            label: "Trigger Condition",
            icon: CodeBracketIcon,
          },
        ]
      : []),
    {
      id: "feedback",
      label: "Feedback",
      icon: ChatBubbleLeftRightIcon,
    },
  ];

  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-lg border border-solid border-neutral-200 bg-neutral-50/40 p-3">
      <PillTabs
        tabs={faultTabs}
        active={activeTab}
        ariaLabel="AI insight sections"
        idPrefix={ID_PREFIX}
        onChange={setActiveTab}
      />

      <div
        role="tabpanel"
        id={panelId(ID_PREFIX, "summary")}
        aria-labelledby={tabId(ID_PREFIX, "summary")}
        tabIndex={0}
        hidden={activeTab !== "summary"}
        className="max-h-80 space-y-2.5 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-300/90 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5"
      >
        <h3 className="m-0 mb-1.5 text-sm font-semibold text-black/90">
          {faultTypeHeading}
        </h3>
        <p className="m-0 whitespace-pre-wrap text-sm leading-relaxed text-black/75">
          {description}
        </p>
        {possibleCauses.length > 0 ? (
          <CollapsibleFaultSection title="Possible causes">
            <FaultListItems items={possibleCauses} />
          </CollapsibleFaultSection>
        ) : null}
        {recommendedChecks.length > 0 ? (
          <CollapsibleFaultSection title="Recommended checks">
            <FaultListItems items={recommendedChecks} />
          </CollapsibleFaultSection>
        ) : null}
        {technicalExplanation ? (
          <CollapsibleFaultSection title="Technical explanation">
            <p className="m-0 whitespace-pre-wrap">{technicalExplanation}</p>
          </CollapsibleFaultSection>
        ) : null}
      </div>

      {showTriggerCondition ? (
        <div
          role="tabpanel"
          id={panelId(ID_PREFIX, "trigger")}
          aria-labelledby={tabId(ID_PREFIX, "trigger")}
          tabIndex={0}
          hidden={activeTab !== "trigger"}
          className="max-h-80 min-h-40 overflow-y-auto"
        >
          <p className="m-0 text-sm text-black/45">
            Trigger condition details are not available yet.
          </p>
        </div>
      ) : null}

      <div
        role="tabpanel"
        id={panelId(ID_PREFIX, "feedback")}
        aria-labelledby={tabId(ID_PREFIX, "feedback")}
        tabIndex={0}
        hidden={activeTab !== "feedback"}
        className={`max-h-80 min-h-40 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed ${
          feedbackText ? "text-black/75" : "text-black/45"
        }`}
      >
        {feedbackText || "No feedback recorded for this insight yet."}
      </div>
    </section>
  );
}
