import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  UniqueIdentifier,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/20/solid";
import { Column, RowModel } from "@tanstack/react-table";
import clsx from "clsx";
import React, { ForwardedRef, forwardRef, useState } from "react";

import { CheckboxGroup } from "../catalyst/checkbox";
import { DebouncedTextField } from "../text-field/debounced";
import { SidebarButton } from "./SidebarButton";
import { DraggableListItem } from "./columnItem";
import { useTableStoreContext } from "./context";
import { FilterItem } from "./filterItem";
import { TransitionPanel } from "./transitionPanel";

type TableSidebarProps<TData> = {
  columns: Column<TData>[];
  row: RowModel<TData>;
} & React.HTMLAttributes<HTMLDivElement>;

export const TableSidebar = forwardRef<
  HTMLDivElement,
  TableSidebarProps<unknown>
>(function TableSidebar<TData>(
  props: TableSidebarProps<TData>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const { columns, className, row, ...divProps } = props;
  const [isOpen, setIsOpen] = useState(false);
  const [isOpenFilters, setIsOpenFilters] = useState(false);

  const { store } = useTableStoreContext();
  const { globalFilter, setGlobalFilter, columnOrder, setColumnOrder } =
    store();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    const oldIndex = columnOrder.indexOf(active.id);
    const newIndex = columnOrder.indexOf(over?.id as UniqueIdentifier);

    setColumnOrder(arrayMove(columnOrder, oldIndex, newIndex));

    return null;
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div
        ref={ref}
        className={clsx(
          className,
          "shadow-mui relative flex max-h-[100%] flex-row-reverse rounded-md border-0 border-l border-solid border-gray-200 bg-white",
        )}
        {...divProps}
      >
        <div
          className="relative w-12 self-stretch overflow-hidden"
          role="tablist"
        >
          <SidebarButton
            isOpen={isOpen}
            buttonLabel="Columns"
            srLabel="Open columns menu"
            onClick={() => setIsOpen(!isOpen)}
          />
          <SidebarButton
            isOpen={isOpenFilters}
            buttonLabel="Filters"
            srLabel="Open filters menu"
            Icon={AdjustmentsHorizontalIcon}
            onClick={() => setIsOpenFilters(!isOpenFilters)}
          />
        </div>
        <TransitionPanel isOpen={isOpen} titlePanel="Columns visibility">
          <SortableContext
            items={columnOrder}
            strategy={verticalListSortingStrategy}
          >
            <ul className="-mx-6 list-none overflow-auto border-x-0 border-y border-solid border-gray-200 p-4">
              <CheckboxGroup>
                {columnOrder.map((column) => {
                  const currentColumn = columns.find((c) => c.id === column);

                  return (
                    <DraggableListItem
                      key={column}
                      column={currentColumn as Column<TData>}
                    />
                  );
                })}
              </CheckboxGroup>
            </ul>
          </SortableContext>
        </TransitionPanel>
        <TransitionPanel isOpen={isOpenFilters} titlePanel="Filters">
          <DebouncedTextField
            size={40}
            name="quick-filter"
            value={globalFilter}
            placeholder="Quick Filter"
            className="space-y-4"
            onChange={setGlobalFilter}
          />
          <ul className="-mx-6 list-none overflow-auto border-x-0 border-y border-solid border-gray-200 p-4">
            <li className="active:outline-brand space-y-4 capitalize active:outline-1">
              {columns.map((column) => {
                const filtersEnabled = column.getCanFilter();

                if (!filtersEnabled) {
                  return null;
                }

                return <FilterItem key={column.id} column={column} />;
              })}
            </li>
          </ul>
        </TransitionPanel>
      </div>
    </DndContext>
  );
});

TableSidebar.displayName = "TableSidebar";
