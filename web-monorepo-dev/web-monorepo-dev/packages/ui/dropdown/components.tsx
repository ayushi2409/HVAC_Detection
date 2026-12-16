"use client";

import {
  CheckIcon,
  ChevronRightIcon,
  CircleStackIcon,
} from "@heroicons/react/24/solid";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import clsx from "clsx";
import * as React from "react";

import { Badge } from "../catalyst/badge";

const DropdownMenu = DropdownMenuPrimitive.Root;

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;

const DropdownMenuGroup = DropdownMenuPrimitive.Group;

const DropdownMenuPortal = DropdownMenuPrimitive.Portal;

const DropdownMenuSub = DropdownMenuPrimitive.Sub;

const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;

const DropdownMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
    inset?: boolean;
  }
>(({ className, inset, children, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    className={clsx(
      "focus:bg-brand-500/10 data-[state=open]:bg-accent flex cursor-pointer select-none items-center rounded-sm px-2 py-2 text-base outline-none",
      inset && "pl-8",
      className,
    )}
    {...props}
  >
    {children}
    <ChevronRightIcon className="ml-auto h-4 w-4" />
  </DropdownMenuPrimitive.SubTrigger>
));

DropdownMenuSubTrigger.displayName =
  DropdownMenuPrimitive.SubTrigger.displayName;

const DropdownMenuSubContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.SubContent
    ref={ref}
    className={clsx(
      "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out",
      "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95",
      "data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2",
      "data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      "z-50 min-w-[8rem] overflow-hidden rounded-md border p-1 shadow-lg",
      className,
    )}
    {...props}
  />
));

DropdownMenuSubContent.displayName =
  DropdownMenuPrimitive.SubContent.displayName;

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content> & {
    /** Portal target. Pass a dialog's element to escape its focus trap. */
    container?: HTMLElement | null;
  }
>(function DropdownMenuContent(
  { className, align = "start", sideOffset = 4, container, ...props },
  ref,
) {
  return (
    <DropdownMenuPrimitive.Portal container={container}>
      <DropdownMenuPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        align={align}
        className={clsx(
          "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
          "data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2",
          "data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          "z-50 min-w-[8rem] overflow-hidden rounded-md border bg-white p-2 shadow-md",
          "max-h-72 overflow-y-auto",
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
});

DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={clsx(
      "focus:bg-brand-500/10 relative flex cursor-pointer focus:text-black/85",
      "select-none items-center rounded-sm px-4 py-2 text-base outline-none",
      "transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      inset && "pl-8",
      className,
    )}
    {...props}
  />
));

DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    checked={checked}
    className={clsx(
      "focus:bg-brand-500/10 relative flex cursor-pointer focus:text-black/85",
      "select-none items-center rounded-sm py-2 pl-8 pr-2 text-base",
      "outline-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <CheckIcon className="h-4 w-4" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
));

DropdownMenuCheckboxItem.displayName =
  DropdownMenuPrimitive.CheckboxItem.displayName;

const DropdownMenuRadioItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem
    ref={ref}
    className={clsx(
      "focus:bg-brand-500/10 relative flex cursor-pointer focus:text-black/85",
      "select-none items-center rounded-sm py-2 pl-8 pr-2 text-base",
      "outline-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <CircleStackIcon className="h-2 w-2 fill-current" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.RadioItem>
));

DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName;

const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    className={clsx(
      "px-2 py-2 text-base font-semibold",
      inset && "pl-8",
      className,
    )}
    {...props}
  />
));

DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    className={clsx("bg-muted -mx-1 my-1 h-px", className)}
    {...props}
  />
));

DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

function DropdownMenuShortcut({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={clsx("ml-auto text-xs tracking-widest opacity-60", className)}
      {...props}
    />
  );
}

DropdownMenuShortcut.displayName = "DropdownMenuShortcut";

type SelectFieldProps = React.ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitive.Root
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
  required?: boolean;
  value?: string[];
  options?: Option[];
  onValueChange?: (value: string[]) => void;
  name?: string;
  noOptionsElement?: React.ReactNode;
};

type Option = { label: string; value: string } & Record<string, string>;

const MultiSelectField = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Root>,
  SelectFieldProps
>((allProps, ref) => {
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
    placeholder = <p className="m-0 text-gray-400">Select an option</p>,
    noOptionsElement,
    value,
    onBlur,
    options = [],
    onValueChange,
    ...props
  } = allProps;
  const id = React.useId();
  const isNormalMargin = margin === "normal";
  const isMedium = fieldSize === "medium";

  const onChange = (newOption: Option) => {
    if (!onValueChange) return;

    if (value?.includes(newOption.value)) {
      onValueChange(value.filter((option) => option !== newOption.value));
    } else {
      onValueChange([...(value ?? []), newOption.value]);
    }
  };

  const selectedOptions =
    value?.length === 0
      ? null
      : value?.map((value) => (
          <Badge key={value} color="zinc">
            {options.find((option) => option.value === value)?.label}
          </Badge>
        ));

  const EmptyElement = noOptionsElement ?? (
    <div className="text-gray-400">
      {options.length === 0 ? "No options found." : "Loading options..."}
    </div>
  );

  return (
    <DropdownMenu {...props}>
      <fieldset
        ref={ref}
        disabled={disabled}
        aria-required={isRequired}
        className={clsx(
          "border-none p-0",
          isMedium && isNormalMargin && "mb-6 mt-2",
          isMedium && !isNormalMargin && "mb-2",
          fieldSize === "small" && "my-2",
        )}
      >
        <div
          ref={ref}
          className={clsx(
            "relative bg-white",
            isFullWidth && "w-full",
            "[&>[data-slot=label]+[data-slot=control]]:mt-3",
            "[&>[data-slot=label]+[data-slot=description]]:mt-1",
            "[&>[data-slot=description]+[data-slot=control]]:mt-3",
            "[&>[data-slot=control]+[data-slot=description]]:mt-3",
            "[&>[data-slot=control]+[data-slot=error]]:mt-3",
            disabled && "opacity-50 hover:cursor-not-allowed",
            className,
          )}
        >
          {label ? (
            <label
              htmlFor={id}
              data-slot="label"
              className={clsx(
                "absolute -top-2 left-2 inline-block bg-white px-2 font-normal",
                invalid ? "text-red-500" : "text-gray-700",
                fieldSize === "medium" && "text-base",
                fieldSize === "small" && "text-xs",
              )}
            >
              {label}
              {isRequired ? " *" : null}
            </label>
          ) : null}
          <DropdownMenuTrigger asChild>
            <div
              id={id}
              data-invalid={invalid}
              data-slot="control"
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              className={clsx([
                "flex w-full appearance-none items-center space-x-2 rounded-md bg-white",
                "shadow-sm",

                // Size
                fieldSize === "medium" &&
                  "px-[calc(theme(spacing[3.5])-1px)] pb-2 pt-4 sm:px-[calc(theme(spacing[3])-1px)] sm:pb-[calc(theme(spacing[3])-1px)] sm:pt-[calc(theme(spacing[5])-1px)] ",
                fieldSize === "small" &&
                  "px-[calc(theme(spacing[3])-1px)] pb-[calc(theme(spacing[1.5])-1px)] pt-4",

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
                "data-[disabled]:border-zinc-950/20 data-[disabled]:dark:border-white/15 data-[disabled]:dark:bg-white/[2.5%]",

                // Placeholder
                "data-[placeholder]:text-gray-400",
              ])}
              onBlur={onBlur}
            >
              {selectedOptions ?? placeholder}
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-56">
            {options.length === 0 ? EmptyElement : null}
            {options.map((option) => (
              <DropdownMenuCheckboxItem
                key={option.value}
                checked={value?.includes(option.value) ?? false}
                onCheckedChange={() => onChange(option)}
              >
                {option.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </div>
      </fieldset>
    </DropdownMenu>
  );
});

MultiSelectField.displayName = "MultiSelectField";

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
  MultiSelectField,
};
