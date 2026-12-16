import { GridApi } from "ag-grid-community";
import { create } from "zustand";

import { DeviceTableData } from "../components/columns";

type BulkSelectState = {
  selectedRows: DeviceTableData[];
  selectedCount: number;
  gridApi: GridApi<DeviceTableData> | null;
  setSelection: (count: number, rows: DeviceTableData[]) => void;
  setGridApi: (gridApi: GridApi<DeviceTableData> | null) => void;
};

export const useBulkSelectStore = create<BulkSelectState>()((set) => ({
  selectedRows: [],
  selectedCount: 0,
  gridApi: null,
  setSelection: (count, rows) =>
    set({ selectedCount: count, selectedRows: rows }),
  setGridApi: (gridApi) => set({ gridApi }),
}));
