"use client";

import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "@heroicons/react/24/solid";
import { Label } from "@radix-ui/react-label";
import * as SelectPrimitive from "@radix-ui/react-select";
import clsx from "clsx";
import * as React from "react";
import { twMerge } from "tailwind-merge";

import { Button } from "../button/component";

const Select = SelectPrimitive.Root;

const SelectGroup = SelectPrimitive.Group;

const SelectValue = SelectPrimitive.Value;

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    asChild
    className={clsx(
      "border-input bg-background ring-offset-background placeholder:text-muted-foreground",
      "focus:ring-ring flex h-10 w-full items-center justify-between rounded-md border px-3 py-2",
      "text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
      "[&>span]:line-clamp-1",
      className,
    )}
    {...props}
  >
    <Button isFullWidth variant="outlined">
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="h-4 w-4 opacity-50" />
      </SelectPrimitive.Icon>
    </Button>
  </SelectPrimitive.Trigger>
));

SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={clsx(
      "flex cursor-default items-center justify-center py-1",
      className,
    )}
    {...props}
  >
    <ChevronUpIcon className="h-4 w-4" />
  </SelectPrimitive.ScrollUpButton>
));

SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;

const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={clsx(
      "flex cursor-default items-center justify-center py-1",
      className,
    )}
    {...props}
  >
    <ChevronDownIcon className="h-4 w-4" />
  </SelectPrimitive.ScrollDownButton>
));

SelectScrollDownButton.displayName =
  SelectPrimitive.ScrollDownButton.displayName;

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      position={position}
      className={clsx(
        "relative z-[calc(theme(zIndex[50])+10)] max-h-64 min-w-[8rem] overflow-hidden rounded-md font-sans",
        "border border-solid border-gray-200 bg-white shadow-md",
        "data-[state=open]:animate-in data-[state=open]:zoom-in-95 data-[state=open]:fade-in-0",
        "data-[state=closed]:animate-out data-[state=closed]:zoom-out-95 data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
        position === "popper" &&
          "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
        className,
      )}
      {...props}
    >
      <SelectScrollUpButton />
      <SelectPrimitive.Viewport
        className={clsx(
          "p-1",
          position === "popper" &&
            "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]",
        )}
      >
        {children}
      </SelectPrimitive.Viewport>
      <SelectScrollDownButton />
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
));

SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={clsx("py-1.5 pl-8 pr-2 text-sm font-semibold", className)}
    {...props}
  />
));

SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={clsx(
      "focus:bg-brand/10 relative flex w-full cursor-default items-center",
      "select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm",
      "outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2 flex items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <CheckIcon className="h-4 w-4" />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));

SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={clsx("bg-muted -mx-1 my-1 h-px", className)}
    {...props}
  />
));

SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

type SelectFieldProps = React.ComponentPropsWithoutRef<
  typeof SelectPrimitive.Root
> & {
  label?: string;
  invalid?: boolean;
  helperText?: string;
  isFullWidth?: boolean;
  fieldSize?: "small" | "medium";
  disabled?: boolean;
  className?: string;
  margin?: "dense" | "normal";
  placeholder?: string;
  onBlur?: () => void;
  id?: string;
  LabelProps?: { className?: string };
  keepLabelColor?: boolean;
};

const SelectField = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  SelectFieldProps & { sortItems?: boolean }
>((allProps, forwardedRef) => {
  const {
    children,
    label,
    isFullWidth,
    required: isRequired,
    disabled,
    margin = "normal",
    fieldSize = "medium" as "small" | "medium",
    invalid = false,
    className,
    helperText,
    placeholder = "Select an option",
    sortItems = true,
    value,
    onBlur,
    id: idProp,
    LabelProps,
    keepLabelColor,
    ...props
  } = allProps;

  const sortedChildren = React.useMemo(() => {
    if (!sortItems || !children) return children;

    return React.Children.toArray(children).sort((a, b) => {
      if (React.isValidElement(a) && React.isValidElement(b)) {
        return String(a.props.children).localeCompare(
          String(b.props.children),
          undefined,
          {
            sensitivity: "base",
          },
        );
      }

      return 0;
    });
  }, [children, sortItems]);

  const fallbackId = React.useId();
  const id = idProp ?? fallbackId;
  const isNormalMargin = margin === "normal";

  return (
    <fieldset
      disabled={disabled}
      aria-required={isRequired}
      className={twMerge(
        clsx(
          "border-none p-0",
          isNormalMargin && "mb-6 mt-2",
          !isNormalMargin && "mb-2",
          className,
        ),
      )}
    >
      <SelectPrimitive.Root
        value={value}
        required={isRequired}
        disabled={disabled}
        {...props}
      >
        <div
          className={clsx(
            "relative bg-white",
            "min-w-0 max-w-full",
            isFullWidth && "w-full",
            "[&>[data-slot=label]+[data-slot=control]]:mt-3",
            "[&>[data-slot=label]+[data-slot=description]]:mt-1",
            "[&>[data-slot=description]+[data-slot=control]]:mt-3",
            "[&>[data-slot=control]+[data-slot=description]]:mt-3",
            "[&>[data-slot=control]+[data-slot=error]]:mt-3",
            disabled &&
              !keepLabelColor &&
              "opacity-50 hover:cursor-not-allowed",
          )}
        >
          {label ? (
            <Label asChild htmlFor={id}>
              <label
                data-slot="label"
                htmlFor={id}
                className={twMerge(
                  clsx(
                    "absolute -top-2 left-2 inline-block bg-white px-2 font-normal",
                    "max-w-max whitespace-nowrap",
                    invalid ? "text-red-500" : "text-gray-700",
                    fieldSize === "medium" && "text-sm",
                    fieldSize === "small" && "text-xs",
                  ),
                  LabelProps?.className,
                )}
              >
                {label}
                {isRequired ? " *" : null}
              </label>
            </Label>
          ) : null}
          <SelectPrimitive.Trigger ref={forwardedRef} asChild id={id}>
            <button
              type="button"
              aria-haspopup="listbox"
              data-invalid={invalid}
              data-slot="control"
              className={twMerge(
                "flex appearance-none items-center justify-between rounded-md bg-white",
                "w-full min-w-0 max-w-full shadow-sm",

                // Size
                fieldSize === "medium" &&
                  "px-[calc(theme(spacing[3.5])-1px)] py-2 sm:px-[calc(theme(spacing[3])-1px)] sm:py-[calc(theme(spacing[3])-1px)]",
                fieldSize === "small" &&
                  "min-h-[2.25rem] px-[calc(theme(spacing[3])-1px)] py-[calc(theme(spacing[1.5])-1px)]",

                // Border
                "border-none",
                "ring-1 ring-inset ring-gray-300",

                // Background color
                "bg-transparent dark:bg-white/5",

                // Hide default focus styles
                "focus:outline-none",
                "focus:ring-brand focus:ring-2 focus:ring-inset",
                "data-[state=open]:ring-brand data-[state=open]:ring-2 data-[state=open]:ring-inset",

                // hover styles
                "hover:ring-gray-400 dark:hover:ring-white/20",

                // Invalid state
                "data-[invalid=true]:data-[hover]:ring-red-500 data-[invalid=true]:ring-red-500",
                "data-[state=open]:data-[invalid=true]:ring-red-500",
                "focus:data-[invalid=true]:ring-red-500",

                // Disabled state
                "data-[disabled]:focus:ring-1 data-[disabled]:focus:ring-inset data-[disabled]:focus:ring-zinc-950/20 ",
                "data-[disabled]:bg-zinc-200",
                disabled && keepLabelColor && "cursor-not-allowed opacity-50",

                // Placeholder
                "data-[placeholder]:text-gray-400",
                className,
              )}
              onBlur={onBlur}
            >
              <span
                className={clsx(
                  `font-inherit block max-w-60 truncate`,
                  fieldSize === "small" && "text-sm",
                  fieldSize === "medium" && "text-base",
                )}
              >
                <SelectValue placeholder={placeholder} />
              </span>

              <SelectPrimitive.Icon asChild>
                <ChevronDownIcon className="h-4 w-4 text-zinc-900" />
              </SelectPrimitive.Icon>
            </button>
          </SelectPrimitive.Trigger>
        </div>
        {helperText ? (
          <p
            data-slot={invalid ? "error" : "description"}
            className={clsx(
              "mx-2 my-1",
              invalid ? "text-xs text-red-500" : "text-xs text-gray-500",
            )}
          >
            {helperText}
          </p>
        ) : null}
        <SelectContent side="bottom">
          {sortItems ? sortedChildren : children}
        </SelectContent>
      </SelectPrimitive.Root>
    </fieldset>
  );
});

SelectField.displayName = "SelectField";

export {
  Select,
  SelectContent,
  SelectField,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
