import { UniqueIdentifier } from "@dnd-kit/core";
import { VisibilityState } from "@tanstack/react-table";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TableStore = {
  columnsVisibility: VisibilityState;
  setColumnsVisibility: (columnsVisibility: VisibilityState) => void;
  globalFilter: string;
  setGlobalFilter: (value: string) => void;
  rowSelection: Record<string, boolean>;
  setRowSelection: (rowSelection: Record<string, boolean>) => void;
  columnOrder: UniqueIdentifier[];
  setColumnOrder: (columnOrder: UniqueIdentifier[]) => void;
};

export const createTableStore = (tablePrefix: string) =>
  create<TableStore>()(
    persist(
      (set) => ({
        columnsVisibility: {},
        setColumnsVisibility: (columnsVisibility: VisibilityState) =>
          set({ columnsVisibility }),
        globalFilter: "",
        setGlobalFilter: (value: string) => set({ globalFilter: value }),
        rowSelection: {},
        setRowSelection: (rowSelection: Record<string, boolean>) =>
          set({ rowSelection }),
        columnOrder: [],
        setColumnOrder: (columnOrder: UniqueIdentifier[]) => {
          set({ columnOrder });
        },
      }),
      {
        name: `${tablePrefix}-table-store`,
        version: 2,
        partialize: (state) => {
          return {
            columnsVisibility: state.columnsVisibility,
            columnOrder: state.columnOrder,
          };
        },
      },
    ),
  );
