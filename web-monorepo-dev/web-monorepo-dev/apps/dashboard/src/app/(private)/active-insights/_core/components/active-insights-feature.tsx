"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  InsightSeverity,
  InsightType,
  type ActiveInsightRow,
  type AiFault,
} from "../aiFaults.api";
import {
  DEFAULT_APPLIED_FILTERS,
  SEVERITY_FILTER_BY_TAB,
  buildActiveInsightsHref,
  parseSelectedFaultId,
  toInsightTypeFilter,
  toResolutionFilter,
  type ActiveInsightAppliedFilters,
} from "../insights-helpers";
import {
  mapInsightRowToListItem,
  toInsightSeverity,
} from "../mapAiFaultToListItem";
import { useAiFaultsInfiniteQuery } from "../queries";
import { ActiveInsightDetail } from "./active-insight-detail";
import { ActiveInsightDetailHeader } from "./active-insight-detail-header";
import {
  ActiveInsightRuleDetail,
  ActiveInsightRuleDetailHeader,
} from "./active-insight-rule-detail";
import { ActiveInsightsPanel } from "./active-insights-panel";

type ActiveInsightsFeatureProps = {
  selectedFaultId: string | number | undefined;
};

export function ActiveInsightsFeature(props: ActiveInsightsFeatureProps) {
  const { selectedFaultId: initialFaultId } = props;
  const [selectedFaultId, setSelectedFaultId] = useState(initialFaultId);
  const [activeTab, setActiveTab] = useState<InsightSeverity>(
    InsightSeverity.Critical,
  );
  const [appliedFilters, setAppliedFilters] =
    useState<ActiveInsightAppliedFilters>(DEFAULT_APPLIED_FILTERS);

  // Every value here goes into the request, so it also goes into the query key:
  // changing any of them starts a fresh page list with no cursor.
  const listFilters = useMemo(
    () => ({
      severity: SEVERITY_FILTER_BY_TAB[activeTab],
      resolution: toResolutionFilter(appliedFilters.statusFilters),
      insightType: toInsightTypeFilter(appliedFilters.typeFilters),
    }),
    [activeTab, appliedFilters],
  );

  const aiFaultsQuery = useAiFaultsInfiniteQuery(listFilters);

  useEffect(() => {
    setSelectedFaultId(initialFaultId);
  }, [initialFaultId]);

  useEffect(() => {
    const syncFromUrl = () =>
      setSelectedFaultId(
        parseSelectedFaultId(
          new URLSearchParams(window.location.search).get("id"),
        ),
      );

    window.addEventListener("popstate", syncFromUrl);

    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const handleSelectFault = useCallback(
    (faultId: string | number) => {
      if (faultId === selectedFaultId) {
        return;
      }

      window.history.pushState(null, "", buildActiveInsightsHref({ faultId }));
      setSelectedFaultId(faultId);
    },
    [selectedFaultId],
  );

  const rows = useMemo(
    () => (aiFaultsQuery.data?.pages ?? []).flatMap((page) => page.data),
    [aiFaultsQuery.data],
  );

  const items = useMemo(() => rows.map(mapInsightRowToListItem), [rows]);

  const aiFaults = useMemo(
    () =>
      rows.filter(
        (row): row is AiFault => row.insight_type === InsightType.AiInsight,
      ),
    [rows],
  );

  const rowInList =
    selectedFaultId !== undefined
      ? rows.find((row) => row.id === selectedFaultId)
      : undefined;

  // Each tab fetches only its own severity, so keep the opened insight on
  // screen after a tab switch drops it out of the list.
  const [lastSelectedRow, setLastSelectedRow] = useState<ActiveInsightRow>();

  useEffect(() => {
    if (rowInList) {
      setLastSelectedRow(rowInList);
    }
  }, [rowInList]);

  const selectedRow =
    rowInList ??
    (lastSelectedRow?.id === selectedFaultId ? lastSelectedRow : undefined);

  const selectedListItem = selectedRow
    ? mapInsightRowToListItem(selectedRow)
    : undefined;

  const selectedAiFault =
    selectedRow?.insight_type === InsightType.AiInsight
      ? selectedRow
      : undefined;

  const selectedFaultHasUnresolvedChildren = useMemo(() => {
    if (!selectedAiFault) {
      return false;
    }

    return aiFaults.some(
      (fault) => fault.parent_id === selectedAiFault.id && !fault.is_resolved,
    );
  }, [aiFaults, selectedAiFault]);

  const { hasCriticalChildFault, hasCriticalParentFault } = useMemo(() => {
    if (!selectedAiFault) {
      return { hasCriticalChildFault: false, hasCriticalParentFault: false };
    }

    const isCritical = (fault: AiFault): boolean =>
      toInsightSeverity(fault.display_severity) === InsightSeverity.Critical;

    // Faults are only ever two levels deep: a parent with direct children.
    const hasCriticalChildFault = aiFaults.some(
      (fault) => fault.parent_id === selectedAiFault.id && isCritical(fault),
    );

    const parentFault = selectedAiFault.parent_id
      ? aiFaults.find((fault) => fault.id === selectedAiFault.parent_id)
      : undefined;

    const hasCriticalParentFault = parentFault
      ? isCritical(parentFault)
      : false;

    return { hasCriticalChildFault, hasCriticalParentFault };
  }, [aiFaults, selectedAiFault]);

  let insightDetail: ReactNode;

  if (selectedRow && selectedListItem) {
    insightDetail =
      selectedRow.insight_type === InsightType.AiInsight ? (
        <ActiveInsightDetail fault={selectedRow} listItem={selectedListItem} />
      ) : (
        <ActiveInsightRuleDetail
          row={selectedRow}
          listItem={selectedListItem}
        />
      );
  } else if (selectedFaultId) {
    insightDetail = (
      <div className="flex min-h-[480px] items-center justify-center rounded-lg border border-dashed border-neutral-200 bg-neutral-50/50 px-6">
        <p className="m-0 text-center text-sm text-black/50">
          This fault could not be found. It may have been removed or the link is
          outdated.
        </p>
      </div>
    );
  } else {
    insightDetail = (
      <div className="flex min-h-[480px] items-center justify-center rounded-lg border border-dashed border-neutral-200 bg-neutral-50/50 px-6 lg:min-h-[min(480px,70vh)]">
        <p className="m-0 max-w-sm text-center text-sm text-black/45">
          Select an insight to view details.
        </p>
      </div>
    );
  }

  return (
    <div className="grid min-h-0 w-full min-w-0 grid-cols-1 gap-x-4 gap-y-4 lg:grid-cols-[auto_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)]">
      {selectedRow && selectedListItem ? (
        <div className="min-w-0 self-start rounded-xl border border-b border-solid border-neutral-200 bg-white px-4 py-2 shadow-sm lg:col-start-2 lg:row-start-1">
          {selectedRow.insight_type === InsightType.AiInsight ? (
            <ActiveInsightDetailHeader
              fault={selectedRow}
              listItem={selectedListItem}
              hasUnresolvedChildren={selectedFaultHasUnresolvedChildren}
              hasCriticalChildFault={hasCriticalChildFault}
              hasCriticalParentFault={hasCriticalParentFault}
            />
          ) : (
            <ActiveInsightRuleDetailHeader
              row={selectedRow}
              listItem={selectedListItem}
            />
          )}
        </div>
      ) : null}

      <div className="flex shrink-0 flex-col lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-[calc(100vh-6.5rem)] lg:min-h-0">
        <ActiveInsightsPanel
          selectedFaultId={selectedFaultId}
          items={items}
          activeTab={activeTab}
          appliedFilters={appliedFilters}
          hasNextPage={Boolean(aiFaultsQuery.hasNextPage)}
          isError={aiFaultsQuery.isError}
          isFetchingNextPage={aiFaultsQuery.isFetchingNextPage}
          isLoading={aiFaultsQuery.isLoading}
          onApplyFilters={setAppliedFilters}
          onLoadMore={aiFaultsQuery.fetchNextPage}
          onSelectFault={handleSelectFault}
          onTabChange={setActiveTab}
        />
      </div>

      <div className="min-h-[480px] min-w-0 lg:col-start-2 lg:row-start-2 lg:h-[calc(100vh-13rem)] lg:min-h-0 lg:overflow-y-auto">
        {insightDetail}
      </div>
    </div>
  );
}
