"use client";

import { cn } from "@nclarity/ui/utils";
import {
  ChatBubbleLeftRightIcon,
  ChevronDownIcon,
  SignalIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { useState, type ReactNode } from "react";

import { InsightSource, KeyTelemetryTabId } from "../aiFaults.api";
import { getFaultFeedback, getFaultSymptom } from "../mapAiFaultToListItem";
import type { ActiveInsightListItem, AiFault } from "../service.ssr";
import { ActiveInsightChart } from "./active-insight-chart";
import { ActiveInsightFaultSummary } from "./active-insight-fault-summary";
import { ActiveInsightKeyTelemetryList } from "./active-insight-key-telemetry-list";
import {
  ActiveInsightAddNoteButton,
  ActiveInsightNotesSection,
} from "./active-insight-notes-section";
import { PillTabs, panelId, tabId, type TabConfig } from "./pill-tabs";

type ActiveInsightDetailProps = {
  fault: AiFault;
  listItem: ActiveInsightListItem;
};

const keyTelemetryTabs: TabConfig<KeyTelemetryTabId>[] = [
  { id: KeyTelemetryTabId.Telemetry, label: "Telemetry", icon: SignalIcon },
  {
    id: KeyTelemetryTabId.Notes,
    label: "Notes",
    icon: ChatBubbleLeftRightIcon,
  },
];

export function CollapsibleFaultSection(props: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const { title, defaultOpen = false, children } = props;
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-brand-500/20 bg-brand-500/[0.04] overflow-hidden rounded-lg border border-solid">
      <button
        type="button"
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center gap-2 border-0 bg-transparent px-3.5 py-2.5 text-left"
        onClick={() => setIsOpen((open) => !open)}
      >
        <SparklesIcon aria-hidden className="text-brand-300 h-4 w-4 shrink-0" />
        <span className="text-brand-700 min-w-0 flex-1 text-sm font-semibold">
          {title}
        </span>
        <ChevronDownIcon
          aria-hidden
          className={cn(
            "text-brand-500/70 h-4 w-4 shrink-0 transition-transform",
            isOpen && "rotate-180",
          )}
        />
      </button>
      {isOpen ? (
        <div className="border-brand-500/20 border-0 border-t border-solid px-3.5 py-3 text-sm leading-relaxed text-black/75">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function FaultListItems({ items }: { items: string[] }) {
  return (
    <ul className="m-0 list-disc space-y-1 pl-4">
      {items.map((item, index) => (
        <li key={`${index}-${item}`} className="whitespace-pre-wrap">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function ActiveInsightDetail(props: ActiveInsightDetailProps) {
  const { fault, listItem } = props;
  const [activeKeyTelemetryTab, setActiveKeyTelemetryTab] =
    useState<KeyTelemetryTabId>(KeyTelemetryTabId.Telemetry);
  const faultTypeHeading = fault.fault_type?.trim() || "Insight";
  const description = getFaultSymptom(fault);
  const feedbackText = getFaultFeedback(fault);
  const telemetryEntries = Object.entries(fault.key_telemetry ?? {});
  const possibleCauses = (fault.possible_causes ?? []).filter(
    (item) => item.trim() !== "",
  );
  const recommendedChecks = (fault.recommended_checks ?? []).filter(
    (item) => item.trim() !== "",
  );
  const technicalExplanation = fault.technical_explanation?.trim() ?? "";

  return (
    <div className="flex min-h-[480px] min-w-0 flex-1 flex-col gap-3">
      <ActiveInsightChart
        compressorCount={fault.equipment_details?.compressorCount ?? 1}
        equipmentId={listItem.equipmentId}
        equipmentProfileId={listItem.equipmentProfileId}
        occurredAtMs={listItem.occurredAtMs}
        timezone={listItem.buildingTimezone}
      />

      <div className="flex flex-1 flex-col gap-3">
        <div className="grid gap-3 lg:grid-cols-[3fr_2fr]">
          <ActiveInsightFaultSummary
            faultTypeHeading={faultTypeHeading}
            description={description}
            possibleCauses={possibleCauses}
            recommendedChecks={recommendedChecks}
            technicalExplanation={technicalExplanation}
            showTriggerCondition={fault.source === InsightSource.Rule}
            feedbackText={feedbackText}
          />

          <section className="flex min-w-0 flex-col rounded-lg border border-solid border-neutral-200 bg-white p-3">
            <PillTabs
              tabs={keyTelemetryTabs}
              active={activeKeyTelemetryTab}
              ariaLabel="Key telemetries and notes"
              idPrefix="Key telemetries"
              trailing={
                activeKeyTelemetryTab === KeyTelemetryTabId.Notes ? (
                  <ActiveInsightAddNoteButton faultId={fault.id} />
                ) : null
              }
              onChange={setActiveKeyTelemetryTab}
            />

            {activeKeyTelemetryTab === KeyTelemetryTabId.Telemetry ? (
              <div
                role="tabpanel"
                id={panelId("Key telemetries", KeyTelemetryTabId.Telemetry)}
                tabIndex={0}
                className="mt-1.5 flex flex-1 flex-col"
                aria-labelledby={tabId(
                  "Key telemetries",
                  KeyTelemetryTabId.Telemetry,
                )}
              >
                {telemetryEntries.length === 0 ? (
                  <p className="m-0 text-sm text-black/45">
                    No telemetry data available for this insight.
                  </p>
                ) : (
                  <div className="border-brand-500/20 bg-brand-500/[0.04] max-h-80 min-h-40 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain rounded-lg border border-solid px-3 py-1.5 [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-300/90 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5">
                    <ActiveInsightKeyTelemetryList
                      deviceId={fault.device_id}
                      entries={telemetryEntries}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div
                role="tabpanel"
                id={panelId("Key telemetries", KeyTelemetryTabId.Notes)}
                tabIndex={0}
                className="mt-1.5 flex flex-1 flex-col"
                aria-labelledby={tabId(
                  "Key telemetries",
                  KeyTelemetryTabId.Notes,
                )}
              >
                <ActiveInsightNotesSection faultId={fault.id} />
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
