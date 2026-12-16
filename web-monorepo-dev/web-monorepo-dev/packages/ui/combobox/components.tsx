"use client";

import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpDownIcon,
} from "@heroicons/react/20/solid";
import { SparklesIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import * as React from "react";
import { twMerge } from "tailwind-merge";

import { Button, ButtonProps } from "../button/component";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../command/components";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/component";

export type ComboboxProps<
  Option = {
    value: string;
    label: string;
    isSuggested?: boolean;
    disabled?: boolean;
  },
> = {
  options: Array<Option>;
  pinnedOptions?: Array<Option>;
  suggestedValue?: string;
  value: string;
  onChange: (value: string) => void;
  label: string;
  fieldLabel?: string;
  emptyLabel?: string;
  placeholder?: string;
  className?: string;
  isFieldStyle?: boolean;
  required?: boolean;
  leftIcon?: React.ReactNode;
} & Omit<ButtonProps, "children" | "onChange" | "className">;

const labelCollator = new Intl.Collator(undefined, { sensitivity: "base" });

type OptionItemProps = {
  option: { value: string; label: string; disabled?: boolean };
  selected: boolean;
  isSuggested: boolean;
  alwaysShowBorder?: boolean;
  onSelect: () => void;
};

function OptionItem({
  option,
  selected,
  isSuggested,
  alwaysShowBorder = false,
  onSelect,
}: OptionItemProps) {
  const labelText = option.label ?? "";
  const nameText = (option as { name?: string }).name ?? labelText;
  const sublabelText = (option as { sublabel?: string }).sublabel;
  // cmdk uses `value` for filtering AND identity — collisions cause
  // null-ref crashes. Embed option.value to guarantee uniqueness;
  // substring search on labelText still works.
  const itemValue = `${labelText}__${option.value}`;

  return (
    <CommandItem
      value={itemValue}
      disabled={option.disabled}
      className={clsx(
        "relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-px after:bg-gray-200 after:content-[''] hover:bg-gray-100",
        !alwaysShowBorder && "last:after:hidden",
      )}
      onSelect={() => {
        if (option.disabled) return;
        onSelect();
      }}
    >
      {isSuggested ? (
        <SparklesIcon className="text-brand mr-2 h-4 w-4 shrink-0" />
      ) : (
        <CheckIcon
          className={clsx(
            "mr-2 h-4 w-4 shrink-0",
            selected ? "opacity-100" : "opacity-0",
          )}
        />
      )}
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{nameText}</span>
        {sublabelText ? (
          <span className="truncate text-xs text-gray-400">{sublabelText}</span>
        ) : null}
      </span>
    </CommandItem>
  );
}

function ComboboxImpl(
  props: ComboboxProps<{ value: string; label: string; disabled?: boolean }>,
) {
  const {
    options = [],
    pinnedOptions = [],
    suggestedValue,
    value,
    onChange,
    label = "Select an option...",
    fieldLabel,
    isFieldStyle = false,
    required = false,
    placeholder = "Search option...",
    emptyLabel = "No option found.",
    className,
    leftIcon,
    ...buttonProps
  } = props;
  const [open, setOpen] = React.useState(false);

  const pinnedIds = React.useMemo(
    () => new Set(pinnedOptions.map((o) => o.value)),
    [pinnedOptions],
  );

  const sortedOptions = React.useMemo(
    () =>
      [...options]
        .filter((o) => !pinnedIds.has(o.value))
        .sort((a, b) => labelCollator.compare(a.label, b.label)),
    [options, pinnedIds],
  );

  const selectedLabel = React.useMemo(
    () =>
      value
        ? pinnedOptions.find((o) => o.value === value)?.label ??
          options.find((option) => option.value === value)?.label ??
          null
        : null,
    [options, pinnedOptions, value],
  );

  const selectStyle = isFieldStyle || fieldLabel !== undefined;
  const isEmpty = !selectedLabel;

  const trigger = (
    <PopoverTrigger asChild>
      <Button
        type="button"
        variant="outlined"
        role="combobox"
        aria-expanded={open}
        aria-required={required}
        className={twMerge(
          "min-w-[200px] justify-between rounded-md border-none bg-white font-normal text-gray-900 shadow-sm",
          "ring-1 ring-inset ring-gray-300",
          "hover:bg-white hover:ring-gray-400 data-[hover]:bg-white data-[hover]:ring-gray-400",
          "focus:ring-brand focus:outline-none focus:ring-2 focus:ring-inset",
          "data-[state=open]:ring-brand data-[state=open]:ring-2 data-[state=open]:ring-inset",
          "disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:opacity-100",
          "data-[disabled]:cursor-not-allowed data-[disabled]:bg-zinc-200 data-[disabled]:opacity-100",
          selectStyle && "rounded-lg px-4 py-3",
          selectStyle && isEmpty && "text-gray-500",
          className,
        )}
        {...buttonProps}
      >
        {suggestedValue && value === suggestedValue && selectedLabel ? (
          <SparklesIcon className="text-brand mr-1.5 h-4 w-4 shrink-0" />
        ) : null}
        <span className="flex min-w-0 flex-1 items-center">
          {leftIcon ? (
            <span className="mr-2 flex shrink-0 items-center">{leftIcon}</span>
          ) : null}
          <span className="min-w-0 truncate">{selectedLabel ?? label}</span>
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
      <Command shouldFilter>
        <CommandInput
          className="border-none outline-none focus:outline-none focus:ring-0"
          placeholder={placeholder}
        />
        <CommandList>
          <CommandEmpty>{emptyLabel}</CommandEmpty>
          {pinnedOptions.length > 0 ? (
            <CommandGroup className="!max-h-none !overflow-visible">
              {pinnedOptions.map((option) => (
                <OptionItem
                  key={option.value}
                  alwaysShowBorder
                  option={option}
                  selected={value === option.value}
                  isSuggested={suggestedValue === option.value}
                  onSelect={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                />
              ))}
            </CommandGroup>
          ) : null}
          <CommandGroup className="!max-h-none !overflow-visible">
            {sortedOptions.map((option) => {
              if (!option || option.value == null) return null;

              return (
                <OptionItem
                  key={option.value}
                  option={option}
                  selected={value === option.value}
                  isSuggested={suggestedValue === option.value}
                  onSelect={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                />
              );
            })}
          </CommandGroup>
        </CommandList>
      </Command>
    </PopoverContent>
  );

  if (fieldLabel !== undefined) {
    return (
      <div className="flex flex-col gap-1.5">
        <span className="text-base font-normal text-gray-700">
          {fieldLabel}
          {required ? " *" : null}
        </span>
        <Popover open={open} onOpenChange={setOpen}>
          {trigger}
          {popover}
        </Popover>
      </div>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {trigger}
      {popover}
    </Popover>
  );
}

export const Combobox = React.memo(ComboboxImpl) as typeof ComboboxImpl;
