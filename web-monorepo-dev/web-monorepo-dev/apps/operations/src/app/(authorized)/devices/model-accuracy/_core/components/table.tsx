"use client";

import { AgTable } from "@nclarity/ui";

import {
  SelectCorporationPlaceholder,
  TableErrorState,
  TableLoadingState,
  TableNoDataState,
} from "@/app/(authorized)/devices/_core/filters/states";
import { useModelAccuracyQuery } from "../hooks/useModelAccuracyQuery";
import { ModelAccuracyRecord } from "../modelAccuracy.api";
import { modelAccuracyGridColumns } from "./columns";
import { FalsePositiveFeedbackDetail } from "./detail";

function NoModelAccuracyRecords() {
  return (
    <TableNoDataState message="No model feedback found for the selected filters." />
  );
}

export function ModelAccuracyTable() {
  const { selectedCorporation, corporationQuery, modelAccuracyData } =
    useModelAccuracyQuery();

  if (!selectedCorporation) {
    return (
      <SelectCorporationPlaceholder description="Please select a corporation from the filter above to view model accuracy." />
    );
  }

  if (corporationQuery.isLoading || modelAccuracyData.isLoading) {
    return <TableLoadingState label="Loading model accuracy data..." />;
  }

  if (corporationQuery.isError || modelAccuracyData.isError) {
    return <TableErrorState title="Error loading model accuracy data" />;
  }

  return (
    <AgTable<ModelAccuracyRecord>
      masterDetail
      detailRowAutoHeight
      tableKey="model-accuracy"
      rowData={modelAccuracyData.data}
      columnDefs={modelAccuracyGridColumns}
      noDataElement={NoModelAccuracyRecords}
      loading={modelAccuracyData.isLoading}
      domLayout="normal"
      detailCellRenderer={FalsePositiveFeedbackDetail}
      // Only rows that actually have false positives get an expand button.
      isRowMaster={(record) => (record?.falsePositiveCount ?? 0) > 0}
      sideBar={{ toolPanels: [], hiddenByDefault: true }}
      defaultColDef={{
        filter: false,
        floatingFilter: false,
        suppressHeaderMenuButton: true,
      }}
    />
  );
}
