"use client";

import { useState } from "react";

import { RuleKeyTelemetryTabId, type RuleInsight } from "../aiFaults.api";
import { ActiveInsightRuleTelemetry } from "./active-insight-rule-telemetry";
import { PillTabs, panelId, tabId, type TabConfig } from "./pill-tabs";

type ActiveInsightRuleTelemetryCardProps = {
  row: RuleInsight;
};

const ruleKeyTelemetryTabs: TabConfig<RuleKeyTelemetryTabId>[] = [
  { id: RuleKeyTelemetryTabId.Telemetry, label: "Key telemetries" },
  { id: RuleKeyTelemetryTabId.Notes, label: "Notes" },
];

export function ActiveInsightRuleTelemetryCard(
  props: ActiveInsightRuleTelemetryCardProps,
) {
  const { row } = props;
  const [activeTab, setActiveTab] = useState<RuleKeyTelemetryTabId>(
    RuleKeyTelemetryTabId.Telemetry,
  );

  return (
    <section className="flex min-w-0 flex-col rounded-lg border border-solid border-neutral-200 bg-neutral-50/40 p-3">
      <PillTabs
        tabs={ruleKeyTelemetryTabs}
        active={activeTab}
        ariaLabel="Key telemetries and notes"
        idPrefix="Key telemetries"
        trailing={
          activeTab === RuleKeyTelemetryTabId.Notes ? (
            <button
              disabled
              type="button"
              className="text-brand hover:text-brand-800 m-0 shrink-0 cursor-not-allowed appearance-none whitespace-nowrap border-0 bg-transparent p-0 text-xs font-semibold underline underline-offset-2 opacity-50 shadow-none"
            >
              +Add Note
            </button>
          ) : null
        }
        onChange={setActiveTab}
      />

      {activeTab === RuleKeyTelemetryTabId.Telemetry ? (
        <div
          role="tabpanel"
          id={panelId("Key telemetries", RuleKeyTelemetryTabId.Telemetry)}
          tabIndex={0}
          className="mt-1.5 max-h-80 overflow-y-auto"
          aria-labelledby={tabId(
            "Key telemetries",
            RuleKeyTelemetryTabId.Telemetry,
          )}
        >
          <ActiveInsightRuleTelemetry row={row} />
        </div>
      ) : (
        <div
          role="tabpanel"
          id={panelId("Key telemetries", RuleKeyTelemetryTabId.Notes)}
          tabIndex={0}
          className="mt-1.5"
          aria-labelledby={tabId(
            "Key telemetries",
            RuleKeyTelemetryTabId.Notes,
          )}
        >
          <p className="m-0 text-sm text-black/45">
            Notes for rule insights will be available soon.
          </p>
        </div>
      )}
    </section>
  );
}
