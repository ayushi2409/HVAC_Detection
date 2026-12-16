import { DateTime } from "luxon";

import {
  InsightResolutionFilter,
  InsightSeverity,
  InsightSeverityFilter,
  InsightType,
  type ActiveInsightRow,
} from "./aiFaults.api";
import { getFaultSymptom } from "./mapAiFaultToListItem";
import type { ActiveInsightListItem } from "./service.ssr";

/** Severity tabs, and the `filters[severity]` value each one requests. */
export const ACTIVE_INSIGHT_TABS: readonly InsightSeverity[] = [
  InsightSeverity.Critical,
  InsightSeverity.General,
  InsightSeverity.Moderate,
];

export const SEVERITY_FILTER_BY_TAB: Record<
  InsightSeverity,
  InsightSeverityFilter
> = {
  [InsightSeverity.Critical]: InsightSeverityFilter.Critical,
  [InsightSeverity.General]: InsightSeverityFilter.General,
  [InsightSeverity.Moderate]: InsightSeverityFilter.Moderate,
};

export type DayGroup = "Today" | "Yesterday" | "Earlier";

const DAY_ORDER: DayGroup[] = ["Today", "Yesterday", "Earlier"];

function dayGroupForMillis(
  ms: number | null,
  buildingTimezone: string,
): DayGroup {
  if (ms === null) {
    return "Earlier";
  }

  const dt = DateTime.fromMillis(ms, { zone: buildingTimezone });

  if (!dt.isValid) {
    return "Earlier";
  }

  const day = dt.startOf("day");
  const today = DateTime.now().setZone(buildingTimezone).startOf("day");

  if (day.equals(today)) {
    return "Today";
  }

  if (day.equals(today.minus({ days: 1 }))) {
    return "Yesterday";
  }

  return "Earlier";
}

/** Builds list URLs while preserving optional selected fault `id`. */
export function buildActiveInsightsHref(options?: {
  faultId?: string | number;
}): string {
  const params = new URLSearchParams();

  if (options?.faultId !== undefined) {
    params.set("id", String(options.faultId));
  }

  const qs = params.toString();

  return qs ? `/active-insights?${qs}` : "/active-insights";
}

export function parseSelectedFaultId(
  raw: string | null | undefined,
): string | number | undefined {
  if (!raw) {
    return undefined;
  }

  const parsed = Number(raw);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : raw;
}

export type ActiveInsightListFilterId = "unresolved" | "resolved";

export type ActiveInsightListFilterDefinition = {
  id: ActiveInsightListFilterId;
  label: string;
  matches: (item: ActiveInsightListItem) => boolean;
};

/** Add new panel list filters here; `filterActiveInsightListItems` applies them. */
export const ACTIVE_INSIGHT_LIST_FILTERS: readonly ActiveInsightListFilterDefinition[] =
  [
    {
      id: "unresolved",
      label: "Unresolved",
      matches: (item) => !item.isResolved,
    },
    {
      id: "resolved",
      label: "Resolved",
      matches: (item) => item.isResolved,
    },
  ];

export type ActiveInsightTypeFilterId = InsightType;

export type ActiveInsightTypeFilterDefinition = {
  id: ActiveInsightTypeFilterId;
  label: string;
};

export const ACTIVE_INSIGHT_TYPE_FILTERS: readonly ActiveInsightTypeFilterDefinition[] =
  [
    { id: InsightType.RuleInsight, label: "Insights" },
    { id: InsightType.AiInsight, label: "Adaptive Insights" },
  ];

/** What the filter dropdown commits when Apply is pressed. */
export type ActiveInsightAppliedFilters = {
  statusFilters: readonly ActiveInsightListFilterId[];
  typeFilters: readonly ActiveInsightTypeFilterId[];
};

export const DEFAULT_APPLIED_FILTERS: ActiveInsightAppliedFilters = {
  statusFilters: ["unresolved"],
  typeFilters: [],
};

/** Status checkboxes to `filters[resolution]`; neither or both means everything. */
export function toResolutionFilter(
  statusFilters: readonly ActiveInsightListFilterId[],
): InsightResolutionFilter {
  const wantsResolved = statusFilters.includes("resolved");
  const wantsUnresolved = statusFilters.includes("unresolved");

  if (wantsResolved && wantsUnresolved) {
    return InsightResolutionFilter.All;
  }

  if (wantsResolved) {
    return InsightResolutionFilter.Resolved;
  }

  if (wantsUnresolved) {
    return InsightResolutionFilter.Unresolved;
  }

  return InsightResolutionFilter.All;
}

/** Type checkboxes to `filters[insightType]`; both or neither narrows nothing. */
export function toInsightTypeFilter(
  typeFilters: readonly ActiveInsightTypeFilterId[],
): InsightType | undefined {
  return typeFilters.length === 1 ? typeFilters[0] : undefined;
}

export type ActiveInsightListQuery = {
  search?: string;
  statusFilters?: readonly ActiveInsightListFilterId[];
  typeFilters?: readonly ActiveInsightTypeFilterId[];
};

function matchesActiveInsightSearch(
  item: ActiveInsightListItem,
  searchTerm: string,
): boolean {
  return (
    item.title.toLowerCase().includes(searchTerm) ||
    item.equipmentLabel.toLowerCase().includes(searchTerm) ||
    item.location.toLowerCase().includes(searchTerm)
  );
}

export function filterActiveInsightListItems(
  items: readonly ActiveInsightListItem[],
  query: ActiveInsightListQuery,
): ActiveInsightListItem[] {
  const searchTerm = query.search?.trim().toLowerCase() ?? "";
  const statusFilters = query.statusFilters ?? [];
  const typeFilters = query.typeFilters ?? [];
  const statusMatchers = ACTIVE_INSIGHT_LIST_FILTERS.filter((filter) =>
    statusFilters.includes(filter.id),
  );

  return items.filter((item) => {
    if (
      statusMatchers.length > 0 &&
      !statusMatchers.some((matcher) => matcher.matches(item))
    ) {
      return false;
    }

    if (typeFilters.length > 0 && !typeFilters.includes(item.insightType)) {
      return false;
    }

    if (!searchTerm) {
      return true;
    }

    return matchesActiveInsightSearch(item, searchTerm);
  });
}

export function isActiveInsightListQueryActive(
  query: ActiveInsightListQuery,
): boolean {
  return Boolean(
    query.search?.trim() ||
      query.statusFilters?.length ||
      query.typeFilters?.length,
  );
}

export function groupByDay<
  GroupableInsight extends Pick<
    ActiveInsightListItem,
    "occurredAtMs" | "buildingTimezone"
  >,
>(items: readonly GroupableInsight[]): [DayGroup, GroupableInsight[]][] {
  const byDay: Record<DayGroup, GroupableInsight[]> = {
    Today: [],
    Yesterday: [],
    Earlier: [],
  };

  for (const item of items) {
    byDay[dayGroupForMillis(item.occurredAtMs, item.buildingTimezone)].push(
      item,
    );
  }

  return DAY_ORDER.map(
    (day) => [day, byDay[day]] as [DayGroup, GroupableInsight[]],
  ).filter((entry) => entry[1].length > 0);
}

/**
 * A fault and its children, recursively. Children are any faults whose
 * `parentId` matches this node's `id`; roots have `parentId === 0` or a parent
 * absent from the set. Nesting depth is unbounded, so traverse recursively.
 */
export type ActiveInsightListNode = ActiveInsightListItem & {
  children: ActiveInsightListNode[];
};

/** Builds a recursive tree of arbitrary depth from a flat list via `parentId`. */
export function buildActiveInsightTree(
  items: readonly ActiveInsightListItem[],
): ActiveInsightListNode[] {
  const nodeById = new Map<string | number, ActiveInsightListNode>();

  for (const item of items) {
    nodeById.set(item.id, { ...item, children: [] });
  }

  const roots: ActiveInsightListNode[] = [];

  for (const item of items) {
    const node = nodeById.get(item.id);

    if (!node) {
      continue;
    }

    const parent =
      item.parentId !== 0 ? nodeById.get(item.parentId) : undefined;

    if (parent && parent !== node) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

const SEVERITY_VALUE_CLASSES: Record<InsightSeverity, string> = {
  [InsightSeverity.General]: "border-amber-200 bg-amber-50 text-amber-900",
  [InsightSeverity.Moderate]: "border-orange-200 bg-orange-50 text-orange-900",
  [InsightSeverity.Critical]: "border-red-200 bg-red-50 text-red-900",
};

/** Filled severity pill for the detail headers. */
const SEVERITY_SOLID_CLASSES: Record<InsightSeverity, string> = {
  [InsightSeverity.General]: "bg-amber-500 text-white",
  [InsightSeverity.Moderate]: "bg-orange-600 text-white",
  [InsightSeverity.Critical]: "bg-red-700 text-white",
};

export function getSeveritySolidClasses(value: string): string {
  if (value in SEVERITY_SOLID_CLASSES) {
    return SEVERITY_SOLID_CLASSES[value as InsightSeverity];
  }

  return "bg-neutral-600 text-white";
}

export function getSeverityValueClasses(value: string): string {
  if (value in SEVERITY_VALUE_CLASSES) {
    return SEVERITY_VALUE_CLASSES[value as InsightSeverity];
  }

  return "border-neutral-200 bg-neutral-50 text-black/75";
}

/** Task description prefill: AI insight symptom + recommended checks, or a rule insight's recommendation text. */
export function buildTaskDescriptionFromInsight(row: ActiveInsightRow): string {
  if (row.insight_type !== InsightType.AiInsight) {
    return row.alert.recommendations ?? "";
  }

  const summary = getFaultSymptom(row);
  const checks = row.recommended_checks?.length
    ? row.recommended_checks.filter((check) => check.trim() !== "")
    : [];

  if (checks.length === 0) {
    return summary;
  }

  const recommendedChecks = checks.map((check) => `- ${check}`).join("\n");

  return `${summary}\n\nRecommended checks:\n${recommendedChecks}`;
}

/** Measure keys omitted from Active Insights telemetry charts. */
export const EXCLUDED_INSIGHT_MEASURE_KEYS = new Set([
  "oapercent",
  "rapercent",
  "madb-1",
  "marh-1",
  "mawb",
  "thermostat_spaceTemp",
  "thermostat_humidity",
  "thermostat_coolSetting",
  "thermostat_heatSetting",
]);
