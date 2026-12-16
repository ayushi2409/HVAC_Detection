"use client";

import { AgTable } from "@nclarity/ui";
import {
  FirstDataRenderedEvent,
  GridApi,
  GridSizeChangedEvent,
  RowHeightParams,
} from "ag-grid-community";
import { useCallback, useRef } from "react";

import {
  SelectCorporationPlaceholder,
  TableErrorState,
  TableLoadingState,
  TableNoDataState,
} from "@/app/(authorized)/devices/_core/filters/states";
import { useTrainingLogsQuery } from "../hooks/useTrainingLogsQuery";
import { TrainingLogsSummary } from "../trainingLogs.api";
import { trainingLogsGridColumns } from "./columns";
import { TrainingStatusDetail } from "./detail";

// AG Grid takes a component type here, so the message is bound at module scope
// rather than passed as a prop.
function NoTrainingLogsRecords() {
  return (
    <TableNoDataState message="No training attempts found for the selected filters." />
  );
}

export function TrainingLogsTable() {
  const { selectedCorporation, corporationQuery, trainingLogsData } =
    useTrainingLogsQuery();
  const MIN_DETAIL_ROW_HEIGHT = 240;
  const detailRowHeightRef = useRef(MIN_DETAIL_ROW_HEIGHT);

  const fitDetailRowToViewport = useCallback(
    (api: GridApi<TrainingLogsSummary>) => {
      const { top, bottom } = api.getVerticalPixelRange();
      const { rowHeight } = api.getSizesForCurrentTheme();
      const nextHeight = Math.max(
        MIN_DETAIL_ROW_HEIGHT,
        bottom - top - rowHeight,
      );

      if (nextHeight === detailRowHeightRef.current) {
        return;
      }

      detailRowHeightRef.current = nextHeight;
      api.resetRowHeights();
    },
    [],
  );

  const onFirstDataRendered = useCallback(
    (event: FirstDataRenderedEvent<TrainingLogsSummary>) => {
      fitDetailRowToViewport(event.api);
      event.api.getDisplayedRowAtIndex(0)?.setExpanded(true);
    },
    [fitDetailRowToViewport],
  );

  const onGridSizeChanged = useCallback(
    (event: GridSizeChangedEvent<TrainingLogsSummary>) =>
      fitDetailRowToViewport(event.api),
    [fitDetailRowToViewport],
  );

  const getRowHeight = useCallback(
    (params: RowHeightParams<TrainingLogsSummary>) =>
      params.node.detail ? detailRowHeightRef.current : undefined,
    [],
  );

  if (!selectedCorporation) {
    return (
      <SelectCorporationPlaceholder description="Please select a corporation from the filter above to view training logs." />
    );
  }

  if (corporationQuery.isLoading || trainingLogsData.isLoading) {
    return <TableLoadingState label="Loading training logs..." />;
  }

  if (corporationQuery.isError || trainingLogsData.isError) {
    return <TableErrorState title="Error loading training logs" />;
  }

  const summary = trainingLogsData.data;

  return (
    <AgTable<TrainingLogsSummary>
      masterDetail
      tableKey="training-logs"
      rowData={summary ? [summary] : []}
      columnDefs={trainingLogsGridColumns}
      noDataElement={NoTrainingLogsRecords}
      loading={trainingLogsData.isLoading}
      domLayout="normal"
      detailCellRenderer={TrainingStatusDetail}
      isRowMaster={(record) => (record?.totalDevices ?? 0) > 0}
      getRowHeight={getRowHeight}
      sideBar={{ toolPanels: [], hiddenByDefault: true }}
      defaultColDef={{
        filter: false,
        floatingFilter: false,
        suppressHeaderMenuButton: true,
      }}
      onFirstDataRendered={onFirstDataRendered}
      onGridSizeChanged={onGridSizeChanged}
    />
  );
}
