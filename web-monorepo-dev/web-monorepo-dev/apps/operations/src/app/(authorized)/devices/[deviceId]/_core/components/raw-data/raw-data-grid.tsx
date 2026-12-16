"use client";

import { AgTable } from "@nclarity/ui";
import type {
  ColDef,
  GetRowIdParams,
  GridApi,
  GridReadyEvent,
  ICellRendererParams,
  IsFullWidthRowParams,
  RowDataUpdatedEvent,
  RowHeightParams,
  ViewportChangedEvent,
} from "ag-grid-community";
import { useCallback, useEffect, useMemo, useRef } from "react";

import {
  buildRawDataColumnDefs,
  type RawDataGridItem,
  type RawDataRowItem,
} from "./raw-data-columns";
import { RawGapBand } from "./raw-gap-band";
import { RawMessageDetail } from "./raw-message-detail";

export type RawDataGridProps = {
  items: RawDataGridItem[];
  timezone: string | null;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  keepReadingRowInPlace: boolean;
  onLoadMore: () => void;
  onActivity: () => void;
};

const ROW_HEIGHT = 52;
const GAP_ROW_HEIGHT = 40;
const LOAD_MORE_THRESHOLD_ROWS = 5;

function GapFullWidthRow({ data }: ICellRendererParams<RawDataGridItem>) {
  return data?.kind === "gap" ? <RawGapBand gap={data.gap} /> : null;
}

function DetailRenderer({ data }: ICellRendererParams<RawDataRowItem>) {
  return data?.kind === "row" ? <RawMessageDetail row={data.row} /> : null;
}

const defaultColDef: ColDef<RawDataGridItem> = {
  filter: false,
  sortable: false,
  enableRowGroup: false,
  enableValue: false,
  suppressHeaderMenuButton: true,
  suppressHeaderContextMenu: true,
  suppressMovable: true,
  cellClass: "flex items-center",
};

export function RawDataGrid({
  items,
  timezone,
  hasNextPage,
  isFetchingNextPage,
  keepReadingRowInPlace,
  onLoadMore,
  onActivity,
}: RawDataGridProps) {
  const apiRef = useRef<GridApi<RawDataGridItem> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const readingAnchorRef = useRef<{ id: string; offset: number } | null>(null);
  const loadMoreRef = useRef({ hasNextPage, isFetchingNextPage, onLoadMore });

  loadMoreRef.current = { hasNextPage, isFetchingNextPage, onLoadMore };

  const columnDefs = useMemo(
    () => buildRawDataColumnDefs(timezone),
    [timezone],
  );

  const captureReadingAnchor = useCallback(() => {
    const api = apiRef.current;

    if (!api || api.isDestroyed()) return;

    const firstIndex = api.getFirstDisplayedRowIndex();
    const node = api.getDisplayedRowAtIndex(firstIndex);
    const viewportTop = api.getVerticalPixelRange().top;

    if (!node?.id || node.rowTop === null) return;

    readingAnchorRef.current = {
      id: node.id,
      offset: viewportTop - node.rowTop,
    };
  }, []);

  useEffect(() => {
    if (keepReadingRowInPlace) captureReadingAnchor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const handleRowDataUpdated = useCallback(
    (event: RowDataUpdatedEvent<RawDataGridItem>) => {
      const anchor = readingAnchorRef.current;

      if (!anchor) return;

      const node = event.api.getRowNode(anchor.id);
      const viewport =
        containerRef.current?.querySelector<HTMLElement>(".ag-body-viewport");

      if (node && node.rowTop !== null && viewport) {
        viewport.scrollTop = node.rowTop + anchor.offset;
      }

      readingAnchorRef.current = null;
    },
    [],
  );

  const handleViewportChanged = useCallback(
    (event: ViewportChangedEvent<RawDataGridItem>) => {
      const {
        hasNextPage: more,
        isFetchingNextPage: busy,
        onLoadMore: load,
      } = loadMoreRef.current;
      const rowCount = event.api.getDisplayedRowCount();

      if (
        more &&
        !busy &&
        rowCount > 0 &&
        event.lastRow >= rowCount - LOAD_MORE_THRESHOLD_ROWS
      ) {
        load();
      }
    },
    [],
  );

  const handleGridReady = useCallback(
    (event: GridReadyEvent<RawDataGridItem>) => {
      apiRef.current = event.api;
    },
    [],
  );

  return (
    <div
      ref={containerRef}
      className="h-[60vh] shrink-0 [&>.table-container]:my-0 [&>.table-container]:h-full"
      onScroll={onActivity}
      onWheel={onActivity}
    >
      <AgTable<RawDataGridItem>
        masterDetail
        detailRowAutoHeight
        suppressCellFocus
        suppressScrollOnNewData
        suppressContextMenu
        tableKey="raw-data"
        domLayout="normal"
        rowData={items}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        getRowId={(params: GetRowIdParams<RawDataGridItem>) => params.data.id}
        fullWidthCellRenderer={GapFullWidthRow}
        isRowMaster={(item: RawDataGridItem) => item.kind === "row"}
        detailCellRenderer={DetailRenderer}
        sideBar={{ hiddenByDefault: true }}
        autoSizeStrategy={{ type: "fitGridWidth" }}
        getRowHeight={(params: RowHeightParams<RawDataGridItem>) =>
          params.data?.kind === "gap" ? GAP_ROW_HEIGHT : ROW_HEIGHT
        }
        isFullWidthRow={(params: IsFullWidthRowParams<RawDataGridItem>) =>
          params.rowNode.data?.kind === "gap"
        }
        onGridReady={handleGridReady}
        onRowDataUpdated={handleRowDataUpdated}
        onViewportChanged={handleViewportChanged}
        onBodyScroll={onActivity}
      />
    </div>
  );
}
