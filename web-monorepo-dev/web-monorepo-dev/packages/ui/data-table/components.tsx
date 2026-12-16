"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";
import { Cell, Header, flexRender } from "@tanstack/react-table";
import clsx from "clsx";
import * as React from "react";
import { twMerge } from "tailwind-merge";

import { DragHandleIcon } from "../icons/HandelDrag";

const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement>
>(({ className, ...props }, ref) => (
  <table
    ref={ref}
    className={twMerge(
      "text-md w-full caption-bottom border-collapse",
      className,
    )}
    {...props}
  />
));

Table.displayName = "Table";

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={clsx("z-10 [&_tr]:border-b", className)}
    {...props}
  />
));

TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={twMerge("[&_tr:last-child]:border-0", className)}
    {...props}
  />
));

TableBody.displayName = "TableBody";

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={twMerge(
      "bg-muted/50 border-t font-medium [&>tr]:last:border-b-0",
      className,
    )}
    {...props}
  />
));

TableFooter.displayName = "TableFooter";

const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={twMerge(
      "hover:bg-muted/50 data-[state=selected]:bg-muted border-collapse border-b transition-colors",
      className,
    )}
    {...props}
  />
));

TableRow.displayName = "TableRow";

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={twMerge(
      "text-muted-foreground px-4 py-2 text-left align-middle font-medium [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
      className,
    )}
    {...props}
  />
));

TableHead.displayName = "TableHead";

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={twMerge(
      "p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
      className,
    )}
    {...props}
  />
));

TableCell.displayName = "TableCell";

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={twMerge("text-muted-foreground mt-4 text-sm", className)}
    {...props}
  />
));

TableCaption.displayName = "TableCaption";

const TableEmpty = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={twMerge(
      "grid h-28 place-items-center items-center py-6 text-center",
      className,
    )}
    {...props}
  >
    <div>
      <InformationCircleIcon className="h-14 w-14" />
    </div>
    <p>No data found.</p>
  </div>
));

TableEmpty.displayName = "TableEmpty";

export function DraggableTableHeader<TData, TValue>({
  header,
}: {
  header: Header<TData, TValue>;
}) {
  const { enableDrag } = header.column.columnDef.meta ?? {};

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: enableDrag ? header.id : "",
    disabled: !enableDrag,
  });

  if (header.isPlaceholder) {
    return null;
  }

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: 100,
  };

  return (
    <TableHead
      ref={enableDrag ? setNodeRef : null}
      className={twMerge(
        clsx(
          { sticky: !isDragging, "z-30": isDragging },
          "group -top-1 whitespace-nowrap border-none bg-gray-100 text-sm font-semibold",
          'after:absolute after:right-0 after:top-[25%] after:h-[50%] after:w-[2px] after:bg-gray-300 after:content-[""] last-of-type:after:contents',
        ),
      )}
    >
      <div
        style={enableDrag ? style : {}}
        className="flex w-full items-center justify-between"
      >
        <button
          type="button"
          className={twMerge(
            clsx(
              "relative isolate gap-x-4 border-none bg-transparent p-0",
              "font-sans font-semibold text-gray-800 text-inherit",
              "hover:cursor-pointer focus:outline-none active:outline-none disabled:cursor-not-allowed disabled:opacity-50",
              { "pointer-events-none": !header.column.getCanSort() },
            ),
          )}
          onClick={
            header.column.getCanSort()
              ? header.column.getToggleSortingHandler()
              : undefined
          }
        >
          {flexRender(header.column.columnDef.header, header.getContext())}
          {header.column.getCanSort()
            ? {
                asc: <ArrowUpIcon className="h-3 w-3" />,
                desc: <ArrowDownIcon className="h-3 w-3" />,
              }[header.column.getIsSorted() as string] ?? (
                <span className="h-3 w-3" />
              )
            : null}
        </button>
        {enableDrag ? (
          <span className="h-5 w-5" {...listeners} {...attributes}>
            <DragHandleIcon className="h-5 w-5 cursor-grab fill-black opacity-0 transition-opacity group-hover:opacity-100" />
          </span>
        ) : null}
      </div>
    </TableHead>
  );
}

export function DraggableCell<TData, TValue>({
  cell,
}: {
  cell: Cell<TData, TValue>;
}) {
  const { enableDrag } = cell.column.columnDef.meta ?? {};
  const { setNodeRef, transform, transition } = useSortable({
    id: enableDrag ? cell.column.id : "",
    disabled: !enableDrag,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <TableCell
      ref={enableDrag ? setNodeRef : null}
      style={enableDrag ? style : {}}
      className="[&:has(div)]:p-0"
    >
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </TableCell>
  );
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
};
