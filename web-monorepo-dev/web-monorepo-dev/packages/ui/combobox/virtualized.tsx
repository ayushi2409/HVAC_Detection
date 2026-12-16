"use client";

import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpDownIcon,
  MagnifyingGlassIcon,
  NoSymbolIcon,
} from "@heroicons/react/20/solid";
import { SparklesIcon } from "@heroicons/react/24/outline";
import * as React from "react";
import { FixedSizeList } from "react-window";

import { Button, ButtonProps } from "../button/component";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/component";
import { SwitchField } from "../switch/components";
import { cn } from "../utils";

export type VirtualizedComboboxOption = {
  value: string;
  label: string;
  sublabel?: string;
  isSuggested?: boolean;
  isDestructive?: boolean;
};

export type VirtualizedComboboxProps = {
  options: VirtualizedComboboxOption[];
  pinnedOptions?: VirtualizedComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  label: string;
  fieldLabel?: string;
  placeholder?: string;
  emptyLabel?: string;
  isSearching?: boolean;
  onEndReached?: () => void;
  isFetchingNextPage?: boolean;
  totalCount?: number;
  hideLinked?: boolean;
  onHideLinkedChange?: (checked: boolean) => void;
  className?: string;
  isFieldStyle?: boolean;
  onOpenChange?: (open: boolean) => void;
} & Omit<ButtonProps, "children" | "onChange" | "className">;

const ROW_HEIGHT = 60;
const MAX_LIST_HEIGHT = 320;

type Row = VirtualizedComboboxOption & { isPinned: boolean };

function OptionIcon({ option, selected }: { option: Row; selected: boolean }) {
  if (option.isDestructive) {
    return <NoSymbolIcon className="h-4 w-4 shrink-0 text-red-600" />;
  }

  if (option.isSuggested) {
    return <SparklesIcon className="text-brand h-4 w-4 shrink-0" />;
  }

  return (
    <CheckIcon
      className={cn("h-4 w-4 shrink-0", selected ? "opacity-100" : "opacity-0")}
    />
  );
}

function OptionRow({
  id,
  option,
  selected,
  highlighted,
  onSelect,
  onHover,
}: {
  id: string;
  option: Row;
  selected: boolean;
  highlighted: boolean;
  onSelect: () => void;
  onHover: () => void;
}) {
  return (
    <div
      id={id}
      role="option"
      aria-selected={selected}
      tabIndex={-1}
      className={cn(
        "relative flex h-full cursor-default select-none items-center gap-2 border-b border-gray-200 px-2 last:border-b-0",
        highlighted ? "bg-gray-100" : "hover:bg-gray-100",
      )}
      onClick={onSelect}
      onMouseEnter={onHover}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
    >
      <OptionIcon option={option} selected={selected} />
      <span className="flex min-w-0 flex-col">
        <span
          title={option.label}
          className={cn(
            "truncate text-sm",
            option.isDestructive ? "text-red-600" : "text-gray-900",
          )}
        >
          {option.label}
        </span>
        {option.sublabel ? (
          <span
            className="truncate text-xs text-gray-400"
            title={option.sublabel}
          >
            {option.sublabel}
          </span>
        ) : null}
      </span>
    </div>
  );
}

function VirtualizedComboboxImpl(props: VirtualizedComboboxProps) {
  const {
    options,
    pinnedOptions = [],
    value,
    onChange,
    searchValue,
    onSearchChange,
    label = "Select an option...",
    fieldLabel,
    placeholder = "Search option...",
    emptyLabel = "No option found.",
    isSearching = false,
    onEndReached,
    isFetchingNextPage = false,
    totalCount,
    hideLinked = false,
    onHideLinkedChange,
    isFieldStyle = false,
    className,
    onOpenChange,
    ...buttonProps
  } = props;

  const instanceId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [highlightedIndex, setHighlightedIndex] = React.useState(0);
  const listRef = React.useRef<FixedSizeList>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const rows = React.useMemo<Row[]>(
    () => [
      ...pinnedOptions.map((o) => ({ ...o, isPinned: true })),
      ...options.map((o) => ({ ...o, isPinned: false })),
    ],
    [pinnedOptions, options],
  );

  React.useEffect(() => {
    setHighlightedIndex(0);
  }, [searchValue]);

  React.useEffect(() => {
    if (open) {
      searchInputRef.current?.focus();
    }
  }, [open]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  const selectedOption = React.useMemo(
    () => rows.find((option) => option.value === value) ?? null,
    [rows, value],
  );

  const selectStyle = isFieldStyle || fieldLabel !== undefined;
  const isEmpty = !selectedOption;

  function selectRow(row: Row | undefined) {
    if (!row) return;
    onChange(row.value);
    handleOpenChange(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((index) => {
        const next = Math.min(index + 1, rows.length - 1);

        listRef.current?.scrollToItem(next);

        return next;
      });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((index) => {
        const next = Math.max(index - 1, 0);

        listRef.current?.scrollToItem(next);

        return next;
      });
    } else if (event.key === "Enter") {
      event.preventDefault();
      selectRow(rows[highlightedIndex]);
    } else if (event.key === "Escape") {
      handleOpenChange(false);
    }
  }

  const itemCount = rows.length + (isFetchingNextPage ? 1 : 0);
  const listHeight = Math.min(itemCount * ROW_HEIGHT, MAX_LIST_HEIGHT);
  const listboxId = `${instanceId}-listbox`;
  const activeDescendant = rows[highlightedIndex]
    ? `${instanceId}-option-${rows[highlightedIndex]!.value}`
    : undefined;

  const trigger = (
    <PopoverTrigger asChild>
      <Button
        type="button"
        variant="outlined"
        role="combobox"
        aria-expanded={open}
        className={cn(
          "min-w-[200px] justify-between rounded-md border-none bg-white font-normal text-gray-900 shadow-sm",
          "ring-1 ring-inset ring-gray-300",
          "hover:bg-white hover:ring-gray-400 data-[hover]:bg-white data-[hover]:ring-gray-400",
          "focus:ring-brand focus:outline-none focus:ring-2 focus:ring-inset",
          "data-[state=open]:ring-brand data-[state=open]:ring-2 data-[state=open]:ring-inset",
          "disabled:cursor-not-allowed disabled:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          selectStyle && "rounded-lg px-4 py-3",
          selectStyle && isEmpty && "text-gray-500",
          className,
        )}
        {...buttonProps}
      >
        <span
          className="min-w-0 flex-1 truncate text-left"
          title={selectedOption?.label ?? label}
        >
          {selectedOption?.label ?? label}
        </span>
        {selectStyle ? (
          <ChevronDownIcon className="ml-2 h-5 w-5 shrink-0 text-gray-900" />
        ) : (
          <ChevronUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        )}
      </Button>
    </PopoverTrigger>
  );

  const popover = (
    <PopoverContent
      align="start"
      className="z-[1400] w-[var(--radix-popover-trigger-width)] bg-white p-0"
    >
      <div className="flex items-center border-b border-gray-200 p-2">
        {isSearching ? (
          <span
            aria-label="Searching"
            className="mr-2 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-solid border-gray-400 border-t-transparent"
          />
        ) : (
          <MagnifyingGlassIcon className="mr-2 h-4 w-4 shrink-0 opacity-50" />
        )}
        <input
          ref={searchInputRef}
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={activeDescendant}
          value={searchValue}
          placeholder={placeholder}
          className="h-11 w-full rounded-md border-none bg-transparent text-sm outline-none placeholder:text-gray-400 focus:outline-none focus:ring-0"
          onChange={(event) => onSearchChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>
      {onHideLinkedChange ? (
        <div className="border-b border-gray-200 px-3 py-2">
          <SwitchField
            layout="horizontal"
            label="Hide linked"
            checked={hideLinked}
            onCheckedChange={onHideLinkedChange}
          />
        </div>
      ) : null}
      {rows.length === 0 ? (
        <div className="px-2 py-6 text-center text-sm text-gray-500">
          {isSearching ? "Searching…" : emptyLabel}
        </div>
      ) : (
        <React.Fragment>
          <div id={listboxId} role="listbox">
            <FixedSizeList
              ref={listRef}
              height={listHeight}
              width="100%"
              itemCount={itemCount}
              itemSize={ROW_HEIGHT}
              itemKey={(index) =>
                index < rows.length ? rows[index]!.value : "__loading-more__"
              }
              onItemsRendered={({ visibleStopIndex }) => {
                const nearEnd = visibleStopIndex >= rows.length - 5;

                // Gated on isFetchingNextPage (the caller's actual query
                // state), not on rows.length — rows.length is post-filter
                // (e.g. the caller drops already-mapped sites), so a fetched
                // page can leave it unchanged and would otherwise wedge this
                // guard forever even though the server still has more pages.
                if (nearEnd && onEndReached && !isFetchingNextPage) {
                  onEndReached();
                }
              }}
            >
              {({ index, style }) =>
                index >= rows.length ? (
                  <div
                    style={style}
                    className="flex items-center justify-center gap-2 text-xs text-gray-400"
                  >
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-solid border-gray-400 border-t-transparent" />
                    Loading more…
                  </div>
                ) : (
                  <div style={style}>
                    <OptionRow
                      id={`${instanceId}-option-${rows[index]!.value}`}
                      option={rows[index]!}
                      selected={value === rows[index]!.value}
                      highlighted={index === highlightedIndex}
                      onSelect={() => selectRow(rows[index])}
                      onHover={() => setHighlightedIndex(index)}
                    />
                  </div>
                )
              }
            </FixedSizeList>
          </div>
          {totalCount !== undefined ? (
            <div className="border-t border-gray-200 px-2 py-1.5 text-center text-xs text-gray-400">
              {options.length >= totalCount
                ? `All ${totalCount} result${
                    totalCount === 1 ? "" : "s"
                  } loaded`
                : `Showing ${options.length} of ${totalCount}`}
            </div>
          ) : null}
        </React.Fragment>
      )}
    </PopoverContent>
  );

  if (fieldLabel !== undefined) {
    return (
      <div className="flex flex-col gap-1.5">
        <span className="text-base font-normal text-gray-700">
          {fieldLabel}
        </span>
        <Popover open={open} onOpenChange={handleOpenChange}>
          {trigger}
          {popover}
        </Popover>
      </div>
    );
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      {trigger}
      {popover}
    </Popover>
  );
}

export const VirtualizedCombobox = React.memo(
  VirtualizedComboboxImpl,
) as typeof VirtualizedComboboxImpl;
