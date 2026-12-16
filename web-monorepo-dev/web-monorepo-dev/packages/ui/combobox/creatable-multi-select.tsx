"use client";

import { CheckIcon, PlusIcon, XMarkIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";
import * as React from "react";

import { Badge } from "../catalyst/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
} from "../command/components";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/component";

export type Option = {
  label: string;
  value: string;
};

export type CreatableMultiSelectProps = {
  value: string[];
  options: Option[];
  onChange: (value: string[]) => void;
  onCreate?: (label: string) => Option | Promise<Option> | void | Promise<void>;
  onRemove?: (value: string) => void;
  label?: string;
  placeholder?: string;
  emptyLabel?: string;
  isLoading?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  helperText?: string;
  required?: boolean;
  className?: string;
  createAndSelect?: boolean;
};

export function CreatableMultiSelect({
  value = [],
  options = [],
  onChange,
  onCreate,
  onRemove,
  label,
  placeholder = "Select...",
  emptyLabel = "No option found.",
  isLoading = false,
  disabled = false,
  invalid = false,
  helperText,
  required = false,
  className,
  createAndSelect = true,
}: CreatableMultiSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");

  const filteredOptions = React.useMemo(() => {
    if (!inputValue.trim()) return options;

    const q = inputValue.trim().toLowerCase();

    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, inputValue]);

  const handleUnselect = (item: string) => {
    if (onRemove) onRemove(item);
    else onChange(value.filter((i) => i !== item));
  };
  const handleSelect = (item: string) => {
    if (value.includes(item)) {
      handleUnselect(item);
    } else {
      onChange([...value, item]);
    }
    setInputValue("");
  };

  const handleCreate = async () => {
    const raw = inputValue.trim();

    if (!raw) return;

    const exists = options.some(
      (o) => o.label.toLowerCase() === raw.toLowerCase(),
    );

    if (exists) {
      setInputValue("");

      return;
    }

    if (onCreate) {
      const created = await Promise.resolve(onCreate(raw));

      const newVal = created?.value;

      if (newVal && createAndSelect) {
        onChange([...value, newVal]);
      }
    } else {
      const fallbackValue = raw.toLowerCase().replace(/\s+/g, "-");

      onChange([...value, fallbackValue]);
    }

    setInputValue("");
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !inputValue && value.length > 0) {
      e.preventDefault();
      handleUnselect(value[value.length - 1]);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      {!!label ? (
        <label
          className={clsx(
            "text-sm font-medium leading-none",
            invalid ? "text-red-500" : "text-gray-700",
          )}
        >
          {label} {required ? "*" : null}
        </label>
      ) : null}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls="creatable-multi-select-list"
            className={clsx(
              "flex min-h-[40px] w-full flex-wrap items-center rounded-lg border bg-white px-3 py-2 text-sm",
              "transition-all hover:border-gray-400",
              "focus:ring-brand-500/40 focus:outline-none focus:ring-2",
              invalid ? "border-red-500" : "border-gray-300",
              disabled && "cursor-not-allowed opacity-50",
              className,
            )}
            onClick={() => !disabled && setOpen(true)}
          >
            <div className="flex flex-wrap gap-1 text-left">
              {value.map((item) => {
                const option = options.find((o) => o.value === item);
                const label = option ? option.label : item;

                return (
                  <Badge
                    key={item}
                    color="zinc"
                    className="flex items-center gap-1 rounded-md border border-gray-300 bg-gray-100 px-2 py-0.5 text-gray-700"
                  >
                    {label}

                    <button
                      type="button"
                      aria-label={`Remove ${label}`}
                      className="cursor-pointer transition hover:text-gray-900"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUnselect(item);
                      }}
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </Badge>
                );
              })}

              {value.length === 0 ? (
                <span className="text-gray-500">{placeholder}</span>
              ) : null}
            </div>
          </button>
        </PopoverTrigger>

        <PopoverContent
          className="!z-[60] w-[var(--radix-popover-trigger-width)] min-w-[var(--radix-popover-trigger-width)] rounded-lg border border-gray-200 bg-white p-0 shadow-lg"
          align="start"
        >
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search or create..."
              className="border-b border-gray-200 px-3 py-2 text-sm focus:outline-none"
              value={inputValue}
              onValueChange={setInputValue}
              onKeyDown={handleInputKeyDown}
            />

            <CommandList
              id="creatable-multi-select-list"
              role="listbox"
              aria-multiselectable="true"
            >
              {isLoading ? (
                <CommandLoading>
                  <div className="py-6 text-center text-sm text-gray-500">
                    Loading...
                  </div>
                </CommandLoading>
              ) : (
                <React.Fragment>
                  {filteredOptions.length === 0 && !inputValue ? (
                    <CommandEmpty>{emptyLabel}</CommandEmpty>
                  ) : null}

                  <CommandGroup>
                    {filteredOptions.map((option) => (
                      <CommandItem
                        key={option.value}
                        value={option.label}
                        role="option"
                        aria-selected={value.includes(option.value)}
                        className="flex cursor-pointer items-center px-3 py-2 text-sm hover:bg-gray-100 aria-selected:bg-gray-100"
                        onSelect={() => handleSelect(option.value)}
                      >
                        <CheckIcon
                          className={clsx(
                            "mr-2 h-4 w-4 transition",
                            value.includes(option.value)
                              ? "opacity-100"
                              : "opacity-0",
                          )}
                        />
                        {option.label}
                      </CommandItem>
                    ))}

                    {onCreate && inputValue.trim() ? (
                      <CommandItem
                        key="create-option"
                        value="create-new-option"
                        className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 aria-selected:bg-gray-100"
                        onSelect={handleCreate}
                      >
                        <PlusIcon className="text-brand-500 h-5 w-5 font-bold" />
                        Create &quot;{inputValue.trim()}&quot;
                      </CommandItem>
                    ) : null}
                  </CommandGroup>
                </React.Fragment>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {!!helperText ? (
        <p
          className={clsx(
            "m-0 p-0 text-[0.8rem] font-medium",
            invalid ? "text-red-500" : "text-gray-500",
          )}
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
