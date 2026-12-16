"use client";

import { AgTable } from "@nclarity/ui";
import { useSearchParams } from "next/navigation";
import { Fragment, useCallback, useMemo } from "react";

import { agColumnDefs } from "@/app/(private)/equipment/_core/components/columns";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import {
  FILTER_ALLOWLIST,
  useEquipmentDatasource,
} from "../hooks/useEquipmentDatasource";
import type { EquipmentListWithSetting } from "../hooks/useEquipmentList";
import { DeleteEquipmentFeature } from "./deleteEquipment";

function NoEquipment() {
  return (
    <div className="grid h-full place-content-center">
      <p className="text-sm text-gray-500">No equipment found</p>
    </div>
  );
}

export function EquipmentList() {
  const thermostatIntegrationActive = useFeatureFlag("thermostat_integration");
  const isActiveInsightsEnabled = useFeatureFlag(
    "active_insights_enablement",
    false,
  );
  const searchParams = useSearchParams();
  const buildingId = searchParams.get("buildingId") ?? undefined;
  const datasource = useEquipmentDatasource(buildingId);

  const columnDefs = useMemo(() => {
    let cols = agColumnDefs;

    if (!thermostatIntegrationActive) {
      cols = cols.filter((col) => col.headerName !== "Thermostat Temperature");
    }

    if (!isActiveInsightsEnabled) {
      cols = cols.filter((col) => col.colId !== "modelStatus");
    }

    cols = cols.map((col) =>
      col.headerName === "Active insights"
        ? {
            ...col,
            cellRendererParams: { showAiInsights: isActiveInsightsEnabled },
          }
        : col,
    );

    return cols;
  }, [thermostatIntegrationActive, isActiveInsightsEnabled]);

  const getRowId = useCallback(
    (params: { data: EquipmentListWithSetting }) => params.data.equipmentId,
    [],
  );

  return (
    <Fragment>
      <DeleteEquipmentFeature />
      <div className="h-[calc(100vh-200px)]">
        <AgTable
          domLayout="normal"
          rowModelType="serverSide"
          serverSideDatasource={datasource}
          cacheBlockSize={20}
          columnDefs={columnDefs}
          noDataElement={NoEquipment}
          tableKey="equipment-list"
          getRowId={getRowId}
          gridStateAllowlist={{ filter: FILTER_ALLOWLIST }}
          groupDisplayType="singleColumn"
          rowBuffer={1}
        />
      </div>
    </Fragment>
  );
}
