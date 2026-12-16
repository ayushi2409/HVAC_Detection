import { ChevronDownIcon, ChevronRightIcon } from "@heroicons/react/20/solid";
import { Column } from "@tanstack/react-table";
import { Fragment, useState } from "react";

import { CheckboxField as CheckboxFieldUI } from "../checkbox/component";
import { DebouncedTextField } from "../text-field/debounced";
import { useTableStoreContext } from "./context";

export function FilterItem<TData>({ column }: { column: Column<TData> }) {
  const [isOpenFilter, setIsOpenFilter] = useState(false);
  const { table, store } = useTableStoreContext();
  const { setRowSelection } = store();

  const facetedUniqueValues = column.getFacetedUniqueValues();
  const uniqueValues = Array.from(facetedUniqueValues.keys());
  const valuesByRow = new Map<string, string[]>();
  // eslint-disable-next-line react/hook-use-state
  const [, setFilteredValues] = useState<string[]>([]);

  const allRows = table.getPreFilteredRowModel().flatRows;
  const allRowsById = new Map<string, (typeof allRows)[number]>();

  allRows.forEach((row) => {
    allRowsById.set(row.id, row);
  });

  for (const value of uniqueValues) {
    allRows.forEach((row) => {
      if (row.getValue(column.id) === value) {
        valuesByRow.set(value, [...(valuesByRow.get(value) ?? []), row.id]);
      }
    });
  }

  const hasFilters = table.getState().columnFilters.length > 0;

  //let areAllSelected: CheckedState = table.getIsAllRowsSelected();
  const allVisibleRows = table.getRowModel().rows.length;

  const selectedVisibleRows = table.getSelectedRowModel().rows.length;

  let areAllSelected: boolean | "indeterminate" = false;

  if (!hasFilters) {
    if (allVisibleRows === 0 || selectedVisibleRows === 0) {
      areAllSelected = false;
    } else if (selectedVisibleRows === allVisibleRows) {
      areAllSelected = true;
    } else {
      areAllSelected = "indeterminate";
    }
  }

  return (
    <Fragment key={column.id}>
      <button
        type="button"
        className="flex flex-row items-center gap-2 border-none bg-transparent"
        onClick={() => setIsOpenFilter(!isOpenFilter)}
      >
        {isOpenFilter ? (
          <ChevronDownIcon className="h-4 w-4" />
        ) : (
          <ChevronRightIcon className="h-4 w-4" />
        )}
        {column.id}
      </button>
      {isOpenFilter ? (
        <Fragment>
          <DebouncedTextField
            size={40}
            name={column.id}
            value={column.getFilterValue() as string}
            placeholder="Filter"
            onChange={(value) => column.setFilterValue(value)}
          />
          <CheckboxFieldUI
            name="select-all-rows"
            color="brand"
            className="mt-2 text-sm"
            label="Select all"
            checked={areAllSelected}
            onCheckedChange={(checkedState) => {
              table.setColumnFilters([]);
              setFilteredValues([]);

              table.toggleAllRowsSelected(
                checkedState === "indeterminate" ? true : checkedState,
              );
            }}
          />
          {uniqueValues.map((value) => {
            const rowsForValue = valuesByRow.get(value) ?? [];
            const currentRowSelection = store.getState().rowSelection;

            const isSelected = rowsForValue.some(
              (rowId) => currentRowSelection[rowId],
            );

            return (
              <CheckboxFieldUI
                key={`field_${column.id}_${value}`}
                label={value}
                color="brand"
                checked={isSelected}
                className="mt-2 text-sm"
                onCheckedChange={(checked) => {
                  table.setColumnFilters([]);

                  setFilteredValues((prev) => {
                    if (checked) {
                      return prev.filter((val) => val !== value);
                    }

                    return [...prev, value];
                  });

                  const newSelection = { ...currentRowSelection };

                  for (const rowId of rowsForValue) {
                    if (checked) {
                      newSelection[rowId] = true;
                    } else {
                      delete newSelection[rowId];
                    }
                  }

                  setRowSelection(newSelection);
                }}
              />
            );
          })}
        </Fragment>
      ) : null}
    </Fragment>
  );
}
