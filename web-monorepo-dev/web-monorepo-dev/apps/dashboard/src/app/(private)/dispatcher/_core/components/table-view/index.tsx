"use client";

import { AgTable } from "@nclarity/ui";
import { useMemo } from "react";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import { agDispatcherListColumns } from "@/app/(private)/dispatcher/_core/components/table-view/columns";
import Loader from "@/components/loader/Loader";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import { customerFilterStore } from "../../hooks/customerFilter";
import { useGetDataDispatcherTable } from "../../hooks/useGetDataDispatcherTable";

export function DispatcherTableView() {
  const { query: getAllEquipmentQuery, data: mapEquipmentData } =
    useGetDataDispatcherTable();

  const { customer } = useSyncExternalStore(
    customerFilterStore.subscribe,
    customerFilterStore.getState,
  );
  const isActiveInsightsEnabled = useFeatureFlag(
    "active_insights_enablement",
    false,
  );

  const columnDefs = useMemo(
    () =>
      agDispatcherListColumns.map((col) =>
        col.field === "activeInsights"
          ? {
              ...col,
              cellRendererParams: { showAiInsights: isActiveInsightsEnabled },
            }
          : col,
      ),
    [isActiveInsightsEnabled],
  );

  if (getAllEquipmentQuery.isLoading) {
    return <Loader />;
  }

  return getAllEquipmentQuery.isSuccess ? (
    <AgTable
      key={customer?.id}
      rowData={mapEquipmentData}
      columnDefs={columnDefs}
      loading={getAllEquipmentQuery.isLoading}
      tableKey="dispatcher-list"
    />
  ) : null;
}
