"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Checkbox,
  TextField,
} from "@nclarity/ui";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import { useCallback, useMemo } from "react";
import { useShallow } from "zustand/react/shallow";

import type { MeasureItem } from "@/app/(authorized)/devices/explorer/_core/service.ssr";
import { useTelemetryStore } from "../store/telemetry";

const GROUP_RENAME_MAP: Record<string, string> = {
  ELECTRICALCHART: "Electrical",
  AIRCHART: "Air",
  VAPORCHART: "Vapor",
  CHILLERWATERLOOP: "Chiller Water Loop",
  REFRIGERANTCYCLE: "Refrigerant Cycle",
  CHILLERAIRCHART: "Chiller Air",
};

function isFahrenheitDuplicate(key: string): boolean {
  return /[a-z\d]F$/.test(key);
}

function normalizeGroupLabel(raw: string): string {
  const upper = raw.toUpperCase();

  if (GROUP_RENAME_MAP[upper]) return GROUP_RENAME_MAP[upper];

  if (!raw.trim()) return "Other";

  return raw;
}

function groupMeasures(
  measures: MeasureItem[],
): { label: string; measures: MeasureItem[] }[] {
  const filtered = measures.filter((m) => !isFahrenheitDuplicate(m.key));
  const byCategory = new Map<string, MeasureItem[]>();

  for (const m of filtered) {
    const chartCategory = Array.isArray(m.chart)
      ? m.chart[0]
      : (m.chart as string | undefined);
    const label = normalizeGroupLabel(chartCategory?.trim() ?? "");
    const list = byCategory.get(label) ?? [];

    list.push(m);
    byCategory.set(label, list);
  }

  return Array.from(byCategory.entries()).map(([label, list]) => ({
    label,
    measures: list,
  }));
}

function matchesSearch(label: string, search: string): boolean {
  if (!search.trim()) return true;

  return label.toLowerCase().includes(search.trim().toLowerCase());
}

type TelemetrySidebarProps = {
  telemetryMeasures?: MeasureItem[];
};

export function TelemetrySidebar({
  telemetryMeasures = [],
}: TelemetrySidebarProps) {
  const { search, setSearch, selectedMeasureIds, toggleMeasure } =
    useTelemetryStore(
      useShallow((s) => ({
        search: s.search,
        setSearch: s.setSearch,
        selectedMeasureIds: s.selectedMeasureIds,
        toggleMeasure: s.toggleMeasure,
      })),
    );

  const selectedIds = useMemo(
    () => new Set(selectedMeasureIds),
    [selectedMeasureIds],
  );

  const filteredMeasures = useMemo(
    () => telemetryMeasures.filter((m) => matchesSearch(m.key ?? "", search)),
    [telemetryMeasures, search],
  );

  const groups = useMemo(
    () => groupMeasures(filteredMeasures),
    [filteredMeasures],
  );

  const selectedInGroup = useCallback(
    (items: MeasureItem[]) => {
      return items.filter((m) => selectedIds.has(m.key)).length;
    },
    [selectedIds],
  );

  const defaultOpenValue = groups[0]?.label ?? "";

  return (
    <aside className="flex flex-col gap-4 overflow-clip rounded-2xl border border-gray-200 bg-white p-4">
      <div className="flex flex-col space-y-1">
        <h2 className="text-base font-semibold leading-none tracking-tight text-gray-950">
          Telemetry
        </h2>
        <p className="text-xs leading-snug text-gray-500">
          Pick the device signals you want to see in charts and tables.
        </p>
      </div>

      <TextField
        type="search"
        placeholder="Search Telemetry"
        value={search}
        aria-label="Search telemetry signals"
        iconPosition="start"
        fieldSize="small"
        className="w-full [&_input]:rounded-lg [&_input]:border-gray-300"
        icon={
          <MagnifyingGlassIcon aria-hidden className="h-4 w-4 text-gray-400" />
        }
        onChange={(e) => setSearch(e.target.value)}
      />

      <Accordion
        collapsible
        type="single"
        defaultValue={defaultOpenValue}
        className="flex flex-col overflow-y-auto"
      >
        {groups.map((group) => {
          const selectedCount = selectedInGroup(group.measures);
          const total = group.measures.length;
          const countStr = `${selectedCount}/${total}`;

          return (
            <AccordionItem
              key={group.label}
              value={group.label}
              className="border-b-0"
            >
              <AccordionTrigger asChild className="!border-0">
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center rounded-md border-none bg-transparent px-2 py-1.5 text-left hover:bg-gray-50 [&[data-state=closed]>svg:first-of-type]:hidden [&[data-state=open]>svg:last-child]:hidden"
                >
                  <span className="flex flex-1 items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                      {group.label}
                    </span>
                    <span className="bg-brand-50 text-brand-700 inline-flex h-5 items-center justify-center rounded-full px-2 text-[11px] font-medium leading-none">
                      {countStr}
                    </span>
                  </span>
                  <ChevronUpIcon className="h-4 w-4 shrink-0 text-gray-400" />
                  <ChevronDownIcon className="h-4 w-4 shrink-0 text-gray-400" />
                </button>
              </AccordionTrigger>
              <AccordionContent className="flex flex-col gap-0.5 pb-1 pt-1">
                {group.measures.map((m) => (
                  <label
                    key={m.key}
                    className="flex cursor-pointer items-center gap-3 rounded-md px-4 py-1.5 text-sm leading-5 tracking-tight text-gray-900 hover:bg-gray-50"
                  >
                    <Checkbox
                      checked={selectedIds.has(m.key)}
                      aria-label={m.text ?? ""}
                      onCheckedChange={() => toggleMeasure(m.key)}
                    />
                    {m.text}
                  </label>
                ))}
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </aside>
  );
}
