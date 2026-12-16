"use client";

import {
  ArrowPathIcon,
  Bars3BottomLeftIcon,
  ChatBubbleLeftRightIcon,
  CodeBracketIcon,
} from "@heroicons/react/24/outline";
import { useState } from "react";

import type { RuleInsight } from "../aiFaults.api";
import { useRuleInsightRelapses } from "../hooks/useRuleInsightRelapses";
import { ActiveInsightRuleRelapses } from "./active-insight-rule-relapses";
import { ActiveInsightRuleTriggerConditions } from "./active-insight-rule-trigger-conditions";
import { PillTabs, panelId, tabId, type TabConfig } from "./pill-tabs";

type RuleTabId = "summary" | "trigger" | "relapses" | "feedback";

const ID_PREFIX = "rule-summary";

type ActiveInsightRuleSummaryProps = {
  row: RuleInsight;
  buildingTimezone: string;
};

export function ActiveInsightRuleSummary(props: ActiveInsightRuleSummaryProps) {
  const { row, buildingTimezone } = props;
  const { alert } = row;

  const [activeTab, setActiveTab] = useState<RuleTabId>("summary");

  const [hasOpenedRelapses, setHasOpenedRelapses] = useState(false);

  const relapses = useRuleInsightRelapses({
    alertId: row.id,
    ruleId: row.ruleId,
    equipmentId: row.equipmentId,
    fetchRelapses: hasOpenedRelapses,
  });

  function handleTabChange(tab: RuleTabId) {
    if (tab === "relapses") {
      setHasOpenedRelapses(true);
    }

    setActiveTab(tab);
  }

  const ruleTabs: TabConfig<RuleTabId>[] = [
    { id: "summary", label: "Summary", icon: Bars3BottomLeftIcon },
    { id: "trigger", label: "Trigger Condition", icon: CodeBracketIcon },
    {
      id: "relapses",
      label: "Relapses",
      icon: ArrowPathIcon,
      count: relapses.tripCount || undefined,
    },
    { id: "feedback", label: "Feedback", icon: ChatBubbleLeftRightIcon },
  ];

  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-lg border border-solid border-neutral-200 bg-neutral-50/40 p-3">
      <PillTabs
        tabs={ruleTabs}
        active={activeTab}
        ariaLabel="Rule insight sections"
        idPrefix={ID_PREFIX}
        onChange={handleTabChange}
      />

      <div
        role="tabpanel"
        id={panelId(ID_PREFIX, "summary")}
        aria-labelledby={tabId(ID_PREFIX, "summary")}
        tabIndex={0}
        hidden={activeTab !== "summary"}
        className="max-h-[28rem] min-h-72 overflow-y-auto"
      >
        <div className="space-y-1.5">
          <h3 className="m-0 text-sm font-semibold text-black/90">
            Recommendation
          </h3>
          <p className="m-0 whitespace-pre-wrap text-sm leading-relaxed text-black/75">
            {alert.recommendations?.trim() ||
              "No recommendation provided for this alert."}
          </p>
        </div>
      </div>

      <div
        role="tabpanel"
        id={panelId(ID_PREFIX, "trigger")}
        aria-labelledby={tabId(ID_PREFIX, "trigger")}
        tabIndex={0}
        hidden={activeTab !== "trigger"}
        className="max-h-[28rem] min-h-72 overflow-y-auto"
      >
        <ActiveInsightRuleTriggerConditions
          alertId={row.id}
          ruleId={row.ruleId}
          equipmentId={row.equipmentId}
        />
      </div>

      <div
        role="tabpanel"
        id={panelId(ID_PREFIX, "relapses")}
        aria-labelledby={tabId(ID_PREFIX, "relapses")}
        tabIndex={0}
        hidden={activeTab !== "relapses"}
        className="max-h-[28rem] min-h-72 overflow-y-auto"
      >
        <ActiveInsightRuleRelapses
          items={relapses.items}
          buildingTimezone={buildingTimezone}
          isLoading={relapses.historyQuery.isLoading}
          isError={relapses.historyQuery.isError}
          hasNextPage={Boolean(relapses.historyQuery.hasNextPage)}
          isFetchingNextPage={relapses.historyQuery.isFetchingNextPage}
          onLoadMore={() => void relapses.historyQuery.fetchNextPage()}
        />
      </div>

      <div
        role="tabpanel"
        id={panelId(ID_PREFIX, "feedback")}
        aria-labelledby={tabId(ID_PREFIX, "feedback")}
        tabIndex={0}
        hidden={activeTab !== "feedback"}
        className="max-h-[28rem] min-h-72 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-black/45"
      >
        No feedback recorded for this insight yet.
      </div>
    </section>
  );
}
