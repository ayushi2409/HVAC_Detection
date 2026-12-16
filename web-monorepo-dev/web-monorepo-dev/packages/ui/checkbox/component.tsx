"use client";

import { CheckIcon } from "@heroicons/react/20/solid";
import { MinusIcon } from "@heroicons/react/24/solid";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import clsx from "clsx";
import * as React from "react";

import { cn } from "../utils";

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & {
    isCircle?: boolean;
  }
>(({ className, checked, isCircle = false, ...props }, ref) => {
  return (
    <CheckboxPrimitive.Root
      ref={ref}
      checked={checked}
      className={cn(
        "border-brand peer flex h-5 w-5 shrink-0 items-center justify-center border-solid bg-white",
        "focus-visible:ring-brand-500/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        isCircle ? "rounded-full border-2" : "rounded-md",
        !isCircle &&
          "data-[state=checked]:bg-brand data-[state=checked]:text-white",
        !isCircle &&
          "data-[state=indeterminate]:text-brand data-[state=indeterminate]:bg-brand/10",
        isCircle && "data-[state=checked]:bg-white",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
        {!isCircle && checked === "indeterminate" ? (
          <MinusIcon className="h-4 w-4 stroke-inherit stroke-[4]" />
        ) : null}
        {!isCircle && checked === true ? (
          <CheckIcon className="h-4 w-4 stroke-inherit stroke-2" />
        ) : null}
        {isCircle && checked === true ? (
          <div className="bg-brand h-4 w-4 rounded-full" />
        ) : null}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
});

Checkbox.displayName = CheckboxPrimitive.Root.displayName;

type CheckboxFieldProps = CheckboxPrimitive.CheckboxProps & {
  isFullWidth?: boolean;
  isRequired?: boolean;
  label: string;
  margin?: "dense" | "normal";
  helperText?: string;
  fieldSize?: "small" | "medium";
  invalid?: boolean;
};

const CheckboxField = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.PropsWithoutRef<CheckboxFieldProps>
>((props, ref) => {
  const {
    label,
    isRequired,
    isFullWidth,
    disabled,
    invalid,
    fieldSize,
    margin,
    className,
    helperText,
    ...rest
  } = props;
  const isNormalMargin = margin === "normal";
  const isMedium = fieldSize === "medium";
  const id = React.useId();

  return (
    <React.Fragment>
      <div
        className={clsx(
          "relative flex items-center justify-start space-x-2",
          isFullWidth && "w-full",
          disabled && "opacity-50 hover:cursor-not-allowed",
          isMedium && isNormalMargin && "mb-6 mt-2",
          isMedium && !isNormalMargin && "mb-2",
          fieldSize === "small" && "my-2",
          className,
        )}
      >
        <Checkbox {...rest} ref={ref} id={`nclarity-ui-checkbox-${id}`} />
        <label
          htmlFor={`nclarity-ui-checkbox-${id}`}
          className={clsx(
            "font-normal",
            invalid ? "text-red-500 dark:text-red-500" : "text-inherit",
            fieldSize === "medium" && "text-sm",
            fieldSize === "small" && "text-xs",
          )}
        >
          {label}
          {isRequired ? " *" : null}
        </label>
      </div>
      {helperText ? (
        <p
          className={clsx(
            "mx-2 my-1",
            invalid ? "text-xs text-red-500" : "text-xs text-gray-500",
          )}
        >
          {helperText}
        </p>
      ) : null}
    </React.Fragment>
  );
});

CheckboxField.displayName = "CheckboxField";

export { Checkbox, CheckboxField };
