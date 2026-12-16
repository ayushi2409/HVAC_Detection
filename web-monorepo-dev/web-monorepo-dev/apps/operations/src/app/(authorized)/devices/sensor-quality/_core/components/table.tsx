"use client";

import { AgTable } from "@nclarity/ui";

import {
  SelectCorporationPlaceholder,
  TableErrorState,
  TableLoadingState,
  TableNoDataState,
} from "@/app/(authorized)/devices/_core/filters/states";
import { useSensorQualityQuery } from "../hooks/useSensorQualityQuery";
import { sensorQualityGridColumns } from "./columns";
import { DeviceRecordsDetail } from "./detail";

// AG Grid takes a component type here, so the message is bound at module scope
// rather than passed as a prop.
function NoDataRecords() {
  return (
    <TableNoDataState message="No devices with missing sensor fields found." />
  );
}

export function SensorQualityTable() {
  const { selectedCorporation, corporationQuery, sensorQualityData } =
    useSensorQualityQuery();

  const data = sensorQualityData.data;

  // Show placeholder when no corporation is selected
  if (!selectedCorporation) {
    return (
      <SelectCorporationPlaceholder description="Please select a corporation from the filter above to view devices with missing sensor fields." />
    );
  }

  if (corporationQuery.isLoading || sensorQualityData.isLoading) {
    return <TableLoadingState label="Loading sensor quality data..." />;
  }

  if (corporationQuery.isError || sensorQualityData.isError) {
    return <TableErrorState title="Error loading sensor quality data" />;
  }

  return (
    <AgTable
      masterDetail
      detailRowAutoHeight
      tableKey="sensor-quality-v2"
      rowData={data ?? []}
      columnDefs={sensorQualityGridColumns}
      noDataElement={NoDataRecords}
      loading={sensorQualityData.isLoading}
      domLayout="normal"
      detailCellRenderer={DeviceRecordsDetail}
      sideBar={{ toolPanels: [], hiddenByDefault: true }}
      defaultColDef={{
        filter: false,
        floatingFilter: false,
        suppressHeaderMenuButton: true,
      }}
      autoSizeStrategy={{
        type: "fitCellContents",
      }}
    />
  );
}
