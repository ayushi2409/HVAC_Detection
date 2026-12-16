/* eslint-disable react/no-unused-prop-types */
import {
  ColumnDef,
  ColumnOrderState,
  OnChangeFn,
  SortingState,
  Table,
  TableOptions,
  getCoreRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ElementType,
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
} from "react";
import { StoreApi, UseBoundStore } from "zustand";

import { TableEmpty } from "./components";
import useLocalStorage from "./hooks/useLocalStorage";
import { TableStore, createTableStore } from "./store";

type TableContextType<TData> = {
  store: UseBoundStore<StoreApi<TableStore>>;
  table: Table<TData>;
  className?: string;
  noDataElement?: React.ElementType;
};

export type DataTableProps<TData> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<TData, any>[];
  data: TData[];
  tablePrefix: string;
  noDataElement?: ElementType;
  tableOptions?: Omit<
    TableOptions<TData>,
    "columns" | "data" | "getCoreRowModel"
  > & {
    getCoreRowModel?: TableOptions<TData>["getCoreRowModel"];
  };
  className?: string;
  childrenTable?: ReactNode;
  name?: string;
};

export const TableContext = createContext<TableContextType<unknown>>({
  store: {} as UseBoundStore<StoreApi<TableStore>>,
  table: {} as Table<unknown>,
});

export function TableProvider<TData extends Record<string, unknown>>(
  props: DataTableProps<TData> & { children: React.ReactNode },
) {
  const {
    data,
    columns,
    tableOptions,
    noDataElement = TableEmpty,
    tablePrefix,
    className,
    children,
    name,
  } = props;

  const store = useMemo(() => createTableStore(tablePrefix), [tablePrefix]);

  const {
    columnsVisibility,
    globalFilter,
    setColumnsVisibility,
    setGlobalFilter,
    rowSelection,
    setRowSelection,
    columnOrder,
    setColumnOrder,
  } = store();

  const [sorting, setSorting] = useLocalStorage<SortingState>(
    `${name}-table-sorting`,
    [],
  );

  const table = useReactTable({
    ...tableOptions,
    data,
    columns: columns as unknown as ColumnDef<TData>[],
    enableRowSelection: true,
    enableMultiRowSelection: true,
    getSortedRowModel:
      tableOptions?.getSortedRowModel ?? getSortedRowModel<TData>(),
    getFilteredRowModel:
      tableOptions?.getFilteredRowModel ?? getFilteredRowModel<TData>(),
    getFacetedUniqueValues:
      tableOptions?.getFacetedUniqueValues ?? getFacetedUniqueValues<TData>(),
    state: {
      ...tableOptions?.state,
      columnVisibility: columnsVisibility,
      globalFilter,
      rowSelection,
      columnOrder: columnOrder as string[],
      sorting,
    },
    onSortingChange: (e) => {
      setSorting(e);
    },
    onRowSelectionChange: (updater) => {
      if (typeof updater === "function") {
        const newState = updater(rowSelection);

        setRowSelection(newState);
      } else if (typeof updater === "object") {
        setRowSelection(updater as typeof rowSelection);
      }
    },
    getCoreRowModel: tableOptions?.getCoreRowModel ?? getCoreRowModel<TData>(),
    onGlobalFilterChange: setGlobalFilter as unknown as OnChangeFn<TData>,
    onColumnVisibilityChange: (updater) => {
      if (typeof updater === "function") {
        const newState = updater(columnsVisibility);

        setColumnsVisibility(newState);
      }
    },
    onColumnOrderChange: setColumnOrder as OnChangeFn<ColumnOrderState>,
    enableMultiSort: true,
    enableMultiRemove: true,
  });

  const rowCount = table.getRowModel().rows.length;

  useEffect(() => {
    if (columnOrder.length > 0) {
      return;
    }

    setColumnOrder(
      columns
        .map((column) => column.id)
        .filter((id): id is string => id !== null && id !== undefined),
    );
  }, [columnOrder.length, columns, setColumnOrder]);

  useEffect(() => {
    if (table.getIsAllRowsSelected() || table.getIsSomeRowsSelected()) {
      return;
    }

    table.toggleAllRowsSelected();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowCount]);

  return (
    <TableContext.Provider
      value={{
        store,
        table: table as Table<unknown>,
        className,
        noDataElement,
      }}
    >
      {children}
    </TableContext.Provider>
  );
}

export const useTableStoreContext = () => {
  const context = useContext(TableContext);

  if (!context) {
    throw new Error("useTableStoreContext must be used within a TableProvider");
  }

  return context;
};
