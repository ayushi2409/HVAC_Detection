"use client";

import { AgTable, agGridNclarityTheme } from "@nclarity/ui";
import {
  GridReadyEvent,
  IServerSideDatasource,
  IServerSideGetRowsParams,
  SelectionChangedEvent,
} from "ag-grid-community";
import React, { useCallback, useMemo, useState } from "react";

import { DeviceService } from "../services/client";
import { useBulkSelectStore } from "../store/bulkSelect";
import { useDevicesSearchStore } from "../store/devicesSearch";
import { DeviceTableData, agColumnDefsServerSide } from "./columns";
import { EditDeviceTypeModal } from "./editDeviceTypeModal";
import {
  DeviceCredentialsModal,
  useDeviceInfoModalStore,
} from "./informationModal";
import { InitialDevicesData, mapDeviceToRow } from "./mapDeviceRow";

function createServerSideDatasource(
  search: string | undefined,
  initialData: InitialDevicesData,
  allowInitialData: boolean,
): IServerSideDatasource {
  let initialDataUsed = !allowInitialData;

  return {
    getRows: async (params: IServerSideGetRowsParams) => {
      const { startRow, endRow, sortModel, filterModel } = params.request;

      if (
        !initialDataUsed &&
        startRow === 0 &&
        !search &&
        !sortModel?.length &&
        (!filterModel || Object.keys(filterModel).length === 0)
      ) {
        initialDataUsed = true;
        params.success({
          rowData: initialData.rows,
          rowCount: initialData.lastRow,
        });

        return;
      }

      try {
        const response = await DeviceService.getAllDevicesPaginated({
          startRow: startRow ?? 0,
          endRow: endRow ?? 50,
          sortModel:
            sortModel?.map((s) => ({
              colId: s.colId,
              sort: s.sort as "asc" | "desc",
            })) ?? [],
          filterModel: filterModel as Record<string, unknown> | undefined,
          search: search || undefined,
        });

        params.success({
          rowData: response.data.map(mapDeviceToRow),
          rowCount: response.lastRow,
        });
      } catch (error) {
        console.error("[DevicesListServerSide] getRows failed:", error);
        params.fail();
      }
    },
  };
}

const devicesGridTheme = agGridNclarityTheme.withParams({
  checkboxCheckedBackgroundColor: "#659E36",
  checkboxCheckedBorderColor: "#659E36",
  selectedRowBackgroundColor: "transparent",
  focusShadow: "none",
  rowHoverColor: "transparent",
  rangeSelectionBorderColor: "transparent",
});

const checkboxColumnDef = {
  colId: "checkbox",
  headerCheckboxSelection: false,
  checkboxSelection: (params: { data?: DeviceTableData }) =>
    !(params.data?.isGateway || params.data?.gatewayId),
  width: 48,
  maxWidth: 48,
  minWidth: 48,
  pinned: "left" as const,
  lockPinned: true,
  lockPosition: true,
  resizable: false,
  sortable: false,
  filter: false,
  suppressHeaderMenuButton: true,
};

export function DevicesListServerSide({
  initialData,
}: {
  initialData: InitialDevicesData;
}) {
  const { device, isOpen, close } = useDeviceInfoModalStore();
  const quickFilterText = useDevicesSearchStore((s) => s.quickFilterText);
  const setSelection = useBulkSelectStore((s) => s.setSelection);
  const setGridApi = useBulkSelectStore((s) => s.setGridApi);
  const [refreshToken, setRefreshToken] = useState(0);

  const datasource = useMemo(
    () =>
      createServerSideDatasource(
        quickFilterText,
        initialData,
        refreshToken === 0,
      ),
    [quickFilterText, initialData, refreshToken],
  );

  const columnDefs = useMemo(
    () => [checkboxColumnDef, ...agColumnDefsServerSide],
    [],
  );

  const onGridReady = useCallback(
    (event: GridReadyEvent<DeviceTableData>) => {
      setGridApi(event.api);
      // Selection must never survive a reload — AgTable restores persisted
      // GridState (including rowSelection) from localStorage on mount, so
      // explicitly clear it back out on every fresh grid init.
      event.api.deselectAll();
    },
    [setGridApi],
  );

  const syncSelection = useCallback(
    (event: SelectionChangedEvent<DeviceTableData>) => {
      const state = event.api.getServerSideSelectionState() as {
        selectAll: boolean;
        toggledNodes?: string[];
      } | null;

      if (!state) return;

      const count = state.selectAll
        ? event.api.getDisplayedRowCount() - (state.toggledNodes?.length ?? 0)
        : state.toggledNodes?.length ?? 0;

      // For individual selections, resolve node IDs → actual row data from the cache.
      // For select-all, we can't enumerate all pages client-side; rows stay empty
      // until a bulk action fetches them server-side using the selection state.
      const rows: DeviceTableData[] = [];

      if (!state.selectAll) {
        state.toggledNodes?.forEach((nodeId) => {
          const node = event.api.getRowNode(nodeId);

          if (node?.data) rows.push(node.data);
        });
      }

      setSelection(count, rows);
    },
    [setSelection],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {isOpen && device ? (
        <DeviceCredentialsModal device={device} onClose={close} />
      ) : null}
      <EditDeviceTypeModal
        onUpdated={() => setRefreshToken((token) => token + 1)}
      />
      <AgTable
        suppressRowClickSelection
        autoSizeStrategy={{ type: "fitCellContents" }}
        cacheBlockSize={50}
        columnDefs={columnDefs}
        domLayout="normal"
        getRowId={(params) => (params.data as DeviceTableData).id}
        rowModelType="serverSide"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        rowSelection={"multiple" as any}
        serverSideDatasource={datasource}
        tableKey="devices-list-ops-ssrm-bulk-v2"
        theme={devicesGridTheme}
        onGridReady={onGridReady}
        onSelectionChanged={syncSelection}
      />
    </div>
  );
}
