"use client";

import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { RowData, flexRender } from "@tanstack/react-table";
import clsx from "clsx";
import { useEffect, useRef } from "react";

import {
  DraggableCell,
  DraggableTableHeader,
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./components";
import { DataTableProps, TableProvider, useTableStoreContext } from "./context";
import { TableSidebar } from "./menu";

export * from "@tanstack/react-table";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    enableDrag?: boolean;
    shouldHide?: boolean;
  }
}

export function Component() {
  const { table, className, noDataElement, store } = useTableStoreContext();
  const { rowSelection, setColumnOrder, columnOrder } = store();
  const NoDataElement = noDataElement ?? TableEmpty;
  const tableRef = useRef<HTMLDivElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active && over) {
      const oldIndex = columnOrder.indexOf(active.id);
      const newIndex = columnOrder.indexOf(over.id);

      setColumnOrder(arrayMove(columnOrder, oldIndex, newIndex));
    }

    return null;
  };

  useEffect(() => {
    if (!tableRef.current) {
      return;
    }

    const tableContainer = tableRef.current;

    const handleResize = () => {
      const documentClientRect =
        tableContainer.ownerDocument.body.getBoundingClientRect();
      const tableClientRect = tableContainer.getBoundingClientRect();

      // 1.5rem is the right padding set in the styles
      tableContainer.style.maxHeight = `calc(100vh - ${tableClientRect.top}px - 1.5rem)`;
      const maxWidth = documentClientRect.width - tableClientRect.left;

      tableContainer.style.maxWidth = `calc(${maxWidth}px - 1.5rem)`;
    };

    document.addEventListener("resize", handleResize);

    handleResize();

    return () => {
      document.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div
        ref={tableRef}
        className={clsx(
          "relative flex w-full flex-1 flex-row overflow-x-auto",
          "rounded-md border border-solid border-gray-200",
          className,
        )}
      >
        <div
          data-slot="table-container"
          className="w-full overflow-auto rounded-md bg-white"
        >
          <Table className="w-full rounded-md border border-solid border-gray-200 transition-all">
            <SortableContext
              items={columnOrder}
              strategy={horizontalListSortingStrategy}
            >
              <TableHeader className="relative z-10">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="z-10 shadow-sm">
                    {headerGroup.headers.map((header) => (
                      <DraggableTableHeader key={header.id} header={header} />
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
            </SortableContext>
            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={table.getAllColumns().length}
                    className="p-4"
                  >
                    <NoDataElement />
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => {
                  const idsRows = Object.keys(rowSelection);
                  const isSelected = idsRows.includes(row.id);

                  if (isSelected) {
                    return (
                      <TableRow
                        key={row.id}
                        className="border-x-0 border-b border-t-0 border-solid border-gray-100 transition-colors hover:bg-gray-50"
                      >
                        {row.getVisibleCells().map((cell) => {
                          if (cell.column.columnDef.meta?.enableDrag) {
                            return (
                              <SortableContext
                                key={cell.id}
                                items={columnOrder}
                              >
                                <DraggableCell cell={cell} />
                              </SortableContext>
                            );
                          }

                          return <DraggableCell key={cell.id} cell={cell} />;
                        })}
                      </TableRow>
                    );
                  }

                  return null;
                })
              )}
            </TableBody>
            {table.getFooterGroups().length === 0 ? null : (
              <TableFooter>
                {table.getFooterGroups().map((footerGroup) => (
                  <TableRow key={footerGroup.id}>
                    {footerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.footer,
                              header.getContext(),
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableFooter>
            )}
          </Table>
        </div>
        <TableSidebar
          data-slot="sidebar-container"
          columns={table.getAllColumns()}
          row={table.getRowModel()}
        />
      </div>
      {/* {
        // @ts-expect-error - Debugging purposes
        process.env.NODE_ENV === "development" ? (
          <pre className="mt-4">
            {JSON.stringify(table.getState(), null, 2)}
          </pre>
        ) : null
      } */}
    </DndContext>
  );
}

export function DataTable<TData extends Record<string, unknown>>(
  props: DataTableProps<TData>,
) {
  return (
    <TableProvider {...props}>
      <Component />
    </TableProvider>
  );
}
