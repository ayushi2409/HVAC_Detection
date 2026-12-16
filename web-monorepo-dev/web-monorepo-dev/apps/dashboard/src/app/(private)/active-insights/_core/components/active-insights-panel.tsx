"use client";

import { Button } from "@nclarity/ui/button/component";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { cn } from "@nclarity/ui/utils";
import {
  BuildingOffice2Icon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  FunnelIcon,
  SparklesIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";

import { InsightSeverity, InsightType } from "../aiFaults.api";
import {
  ACTIVE_INSIGHT_LIST_FILTERS,
  ACTIVE_INSIGHT_TABS,
  ACTIVE_INSIGHT_TYPE_FILTERS,
  buildActiveInsightTree,
  buildActiveInsightsHref,
  filterActiveInsightListItems,
  groupByDay,
  isActiveInsightListQueryActive,
  type ActiveInsightAppliedFilters,
  type ActiveInsightListFilterId,
  type ActiveInsightListNode,
  type ActiveInsightTypeFilterId,
} from "../insights-helpers";
import type { ActiveInsightListItem } from "../service.ssr";
import { ActiveInsightStatusBadges } from "./active-insight-status-badges";

type ActiveInsightsPanelProps = {
  selectedFaultId: string | number | undefined;
  items: readonly ActiveInsightListItem[];
  activeTab: InsightSeverity;
  appliedFilters: ActiveInsightAppliedFilters;
  onApplyFilters: (filters: ActiveInsightAppliedFilters) => void;
  onTabChange: (severity: InsightSeverity) => void;
  isLoading: boolean;
  isError: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  onSelectFault: (faultId: string | number) => void;
};

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

function FilterCheckbox(props: { checked: boolean; label: string }) {
  const { checked, label } = props;

  return (
    <span className="flex items-center gap-2">
      <span
        className={cn(
          "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border border-solid transition-colors",
          checked
            ? "border-brand bg-brand text-white"
            : "border-neutral-300 bg-white",
        )}
      >
        {checked ? (
          <CheckIcon aria-hidden className="h-2.5 w-2.5 stroke-[3]" />
        ) : null}
      </span>
      {label}
    </span>
  );
}

function toggleSelection<T>(list: readonly T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((entry) => entry !== value)
    : [...list, value];
}

export function ActiveInsightsPanel(props: ActiveInsightsPanelProps) {
  const {
    selectedFaultId,
    items,
    activeTab,
    appliedFilters,
    onApplyFilters,
    onTabChange,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    onLoadMore,
    onSelectFault,
  } = props;
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [draftStatusFilters, setDraftStatusFilters] = useState<
    readonly ActiveInsightListFilterId[]
  >(appliedFilters.statusFilters);
  const [draftTypeFilters, setDraftTypeFilters] = useState<
    readonly ActiveInsightTypeFilterId[]
  >(appliedFilters.typeFilters);

  // Opening the dropdown restarts the draft from what is applied, so closing
  // it without pressing Apply discards the edits.
  const handleFilterOpenChange = (open: boolean) => {
    if (open) {
      setDraftStatusFilters(appliedFilters.statusFilters);
      setDraftTypeFilters(appliedFilters.typeFilters);
    }

    setIsFilterOpen(open);
  };

  const applyDraftFilters = () => {
    onApplyFilters({
      statusFilters: draftStatusFilters,
      typeFilters: draftTypeFilters,
    });
    setIsFilterOpen(false);
  };
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string | number>>(
    () => new Set(),
  );

  const toggleExpanded = (id: string | number) =>
    setExpandedIds((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });

  const listQuery = useMemo(
    () => ({
      search,
      statusFilters: appliedFilters.statusFilters,
      typeFilters: appliedFilters.typeFilters,
    }),
    [search, appliedFilters],
  );

  const hasActiveFilter = Boolean(
    appliedFilters.statusFilters.length || appliedFilters.typeFilters.length,
  );

  const matchingItems = useMemo(
    () => filterActiveInsightListItems(items, listQuery),
    [items, listQuery],
  );

  const groups = useMemo(
    () => groupByDay(buildActiveInsightTree(matchingItems)),
    [matchingItems],
  );

  const isQueryActive = isActiveInsightListQueryActive(listQuery);

  // Re-created after every page so a sentinel that never left the viewport
  // (a short page, or one the status filter emptied) keeps paging.
  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !hasNextPage || isFetchingNextPage) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { root: scrollRef.current, rootMargin: "120px" },
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, onLoadMore]);

  const renderInsightCard = (insight: ActiveInsightListItem) => {
    const isSelected = insight.id === selectedFaultId;
    const isAiInsight = insight.insightType === InsightType.AiInsight;

    const insightHref = buildActiveInsightsHref({ faultId: insight.id });

    return (
      <Link
        prefetch={false}
        scroll={false}
        href={insightHref}
        className={cn(
          "block rounded-md border border-solid px-2.5 py-2 no-underline shadow-sm transition-shadow hover:shadow-md",
          isAiInsight
            ? "border-brand-500/30 bg-brand-500/10"
            : "border-neutral-200 bg-white",
          isSelected && "ring-brand ring-2 ring-offset-1 ring-offset-white",
        )}
        onClick={(event) => {
          if (isModifiedClick(event)) {
            return;
          }
          event.preventDefault();
          onSelectFault(insight.id);
        }}
      >
        <span className="flex min-w-0 items-start gap-1 text-xs font-semibold leading-tight text-black/90">
          {isAiInsight ? (
            <SparklesIcon
              aria-hidden
              className="text-brand mt-px h-3.5 w-3.5 shrink-0"
            />
          ) : null}
          <span className="min-w-0">{insight.title}</span>
        </span>
        <ActiveInsightStatusBadges
          isResolved={insight.isResolved}
          isReviewed={insight.isReviewed}
          resolutionCategory={insight.resolutionCategory}
          source={insight.source}
          variant="list"
        />
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex max-w-[10.5rem] items-center gap-1 text-[11px] leading-tight text-black/55">
            <ClockIcon
              aria-hidden
              className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-black/40"
            />
            <span className="min-w-0 truncate">{insight.timeAgo}</span>
          </span>
          <span className="inline-flex max-w-[10.5rem] items-center gap-1 text-[11px] leading-tight text-black/55">
            <WrenchScrewdriverIcon
              aria-hidden
              className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-black/40"
            />
            <span className="min-w-0 truncate">{insight.equipmentLabel}</span>
          </span>
          <span className="inline-flex max-w-[10.5rem] items-center gap-1 text-[11px] leading-tight text-black/55">
            <BuildingOffice2Icon
              aria-hidden
              className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-black/40"
            />
            <span className="min-w-0 truncate">{insight.location}</span>
          </span>
        </div>
      </Link>
    );
  };

  const renderInsightNode = (node: ActiveInsightListNode) => {
    const hasChildren = node.children.length > 0;
    const isExpanded = expandedIds.has(node.id);
    const toggleLabel = isExpanded
      ? "Collapse related insights"
      : "Expand related insights";

    return (
      <li key={node.id}>
        <div className="relative">
          {renderInsightCard(node)}
          {hasChildren ? (
            <button
              type="button"
              aria-expanded={isExpanded}
              aria-label={toggleLabel}
              className="absolute right-1.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md border border-solid border-neutral-200 bg-white text-black/50 transition-colors hover:bg-neutral-50 hover:text-black/80 focus:outline-none focus:ring-1 focus:ring-neutral-300"
              onClick={() => toggleExpanded(node.id)}
            >
              <ChevronDownIcon
                aria-hidden
                className={cn(
                  "h-4 w-4 shrink-0 stroke-[1.75] transition-transform",
                  isExpanded && "rotate-180",
                )}
              />
            </button>
          ) : null}
        </div>
        {hasChildren && isExpanded ? (
          <ul className="m-0 ml-3 mt-1.5 list-none space-y-1.5 border-l border-solid border-neutral-200 p-0 pl-2.5">
            {node.children.map((child) => renderInsightNode(child))}
          </ul>
        ) : null}
      </li>
    );
  };

  const listContent = (() => {
    if (isLoading) {
      return (
        <p className="m-0 py-6 text-center text-sm text-black/50">
          Loading insights…
        </p>
      );
    }

    if (isError) {
      return (
        <p className="m-0 py-6 text-center text-sm text-black/50">
          Unable to load insights. Please try again.
        </p>
      );
    }

    if (matchingItems.length === 0) {
      return (
        <p className="m-0 py-6 text-center text-sm text-black/50">
          {isQueryActive
            ? `No ${activeTab.toLowerCase()} insights match your search or filters.`
            : `No ${activeTab.toLowerCase()} insights to show.`}
        </p>
      );
    }

    return groups.map(([dayLabel, dayItems]) => (
      <div key={dayLabel} className="mb-3 last:mb-0">
        <h3 className="mb-1.5 mt-0 px-0.5 text-[11px] font-semibold uppercase tracking-wide text-black/50">
          {dayLabel} ({dayItems.length})
        </h3>
        <ul className="m-0 list-none space-y-1.5 p-0">
          {dayItems.map((insight) => renderInsightNode(insight))}
        </ul>
      </div>
    ));
  })();

  return (
    <div className="flex max-h-[min(420px,calc(100vh-14rem))] min-h-[240px] w-full max-w-md flex-1 flex-col overflow-hidden rounded-xl border border-solid border-neutral-200 bg-white shadow-sm lg:h-full lg:max-h-none lg:min-h-0 lg:w-[22rem] lg:max-w-[22rem]">
      <div className="shrink-0 border-b border-solid border-neutral-100 px-2.5 py-2">
        <div className="flex items-center justify-between gap-2 px-1 pb-2">
          <h1 className="m-0 text-xl font-medium leading-none tracking-[-0.4px] text-black">
            Active Insights
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="search"
            placeholder="Search title, unit, or building…"
            autoComplete="off"
            className="min-w-0 flex-1 rounded-md border border-solid border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-black/90 placeholder:text-black/40 focus:border-neutral-300 focus:outline-none focus:ring-1 focus:ring-neutral-300"
            value={search}
            aria-label="Search by title, unit, or building"
            onChange={(e) => setSearch(e.target.value)}
          />
          <DropdownMenu
            open={isFilterOpen}
            onOpenChange={handleFilterOpenChange}
          >
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Filter insights"
                className={cn(
                  "inline-flex h-[1.875rem] w-[1.875rem] shrink-0 items-center justify-center rounded-md border border-solid border-neutral-200 bg-white text-black/50 transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-1 focus:ring-neutral-300",
                  hasActiveFilter &&
                    "border-brand/30 bg-brand/5 text-brand hover:bg-brand/10",
                )}
              >
                <FunnelIcon aria-hidden className="h-4 w-4 stroke-[1.75]" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="!max-h-none min-w-[9.5rem] p-1"
            >
              <DropdownMenuLabel className="!px-2.5 !py-1 !text-[10px] !font-bold uppercase tracking-wide text-black/50">
                Status
              </DropdownMenuLabel>
              {ACTIVE_INSIGHT_LIST_FILTERS.map((filter) => (
                <DropdownMenuCheckboxItem
                  key={filter.id}
                  className="!py-1.5 !pl-2.5 !pr-2.5 !text-xs [&>span:first-child]:hidden"
                  checked={draftStatusFilters.includes(filter.id)}
                  onSelect={(event) => event.preventDefault()}
                  onCheckedChange={() =>
                    setDraftStatusFilters((current) =>
                      toggleSelection(current, filter.id),
                    )
                  }
                >
                  <FilterCheckbox
                    checked={draftStatusFilters.includes(filter.id)}
                    label={filter.label}
                  />
                </DropdownMenuCheckboxItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="!px-2.5 !py-1 !text-[10px] !font-bold uppercase tracking-wide text-black/50">
                Type
              </DropdownMenuLabel>
              {ACTIVE_INSIGHT_TYPE_FILTERS.map((filter) => (
                <DropdownMenuCheckboxItem
                  key={filter.id}
                  className="!py-1.5 !pl-2.5 !pr-2.5 !text-xs [&>span:first-child]:hidden"
                  checked={draftTypeFilters.includes(filter.id)}
                  onSelect={(event) => event.preventDefault()}
                  onCheckedChange={() =>
                    setDraftTypeFilters((current) =>
                      toggleSelection(current, filter.id),
                    )
                  }
                >
                  <FilterCheckbox
                    checked={draftTypeFilters.includes(filter.id)}
                    label={filter.label}
                  />
                </DropdownMenuCheckboxItem>
              ))}
              <DropdownMenuSeparator />
              <div className="px-1 pb-0.5 pt-1">
                <Button
                  type="button"
                  variant="filled"
                  size="small"
                  className="w-full justify-center rounded px-2.5 py-1 text-xs font-medium"
                  onClick={applyDraftFilters}
                >
                  Apply
                </Button>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div
          role="tablist"
          aria-label="Filter insights by severity"
          className="mt-2 flex items-center gap-1 rounded-md bg-neutral-100 p-0.5"
        >
          {ACTIVE_INSIGHT_TABS.map((severity) => {
            const isActive = activeTab === severity;

            return (
              <Button
                key={severity}
                type="button"
                role="tab"
                aria-selected={isActive}
                variant={isActive ? "filled" : "secondary"}
                size="small"
                className={cn(
                  "flex-1 shrink-0 gap-1 whitespace-nowrap rounded px-2 py-1 text-xs font-medium shadow-none",
                  !isActive &&
                    "border-transparent bg-transparent text-black/55 data-[hover]:bg-white/60 data-[hover]:text-black/80",
                )}
                onClick={() => onTabChange(severity)}
              >
                {severity}
              </Button>
            );
          })}
        </div>
      </div>
      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-2.5 py-2 pr-1.5 [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-300/90 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-px"
        role="region"
        aria-label="Active insights list"
      >
        {listContent}
        {hasNextPage ? (
          <div ref={sentinelRef} aria-hidden className="h-px" />
        ) : null}
        {isFetchingNextPage ? (
          <p className="m-0 py-3 text-center text-xs text-black/40">
            Loading more…
          </p>
        ) : null}
      </div>
    </div>
  );
}
