"use client";

import * as SwitchPrimitives from "@radix-ui/react-switch";
import clsx from "clsx";
import * as React from "react";
import { twMerge } from "tailwind-merge";

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitives.Root
    className={clsx(
      "focus-visible:ring-brand-500 focus-visible:ring-offset-1",
      "data-[state=checked]:bg-brand-500 data-[state=unchecked]:bg-gray-200",
      "data-[state=checked]:border-brand-500",
      "peer inline-flex h-6 w-10 shrink-0 cursor-pointer items-center border-solid",
      "rounded-full border-2 border-gray-200 transition-colors",
      "focus-visible:ring-brand-500 focus-visible:outline-none focus-visible:ring-2",
      "p-0",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    {...props}
    ref={ref}
  >
    <SwitchPrimitives.Thumb
      className={clsx(
        "pointer-events-none block h-5 w-5 rounded-full bg-white",
        "shadow-lg ring-0 transition-transform",
        "data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0",
      )}
    />
  </SwitchPrimitives.Root>
));

Switch.displayName = SwitchPrimitives.Root.displayName;

const SwitchField = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root> & {
    isRequired?: boolean;
    label?: string;
    margin?: "dense" | "normal";
    helperText?: string;
    invalid?: boolean;
    layout?: "vertical" | "horizontal";
  }
>((props, ref) => {
  const {
    className,
    type,
    isRequired,
    label,
    helperText,
    invalid,
    disabled,
    margin = "normal",
    id,
    layout = "vertical",
    ...inputProps
  } = props;
  let localId = React.useId();
  const isNormalMargin = margin === "normal";

  localId = id ?? localId;

  return (
    <div
      className={twMerge(
        clsx(
          "relative",
          "[&>[data-slot=label]+[data-slot=control]]:mt-3",
          "[&>[data-slot=label]+[data-slot=description]]:mt-1",
          "[&>[data-slot=description]+[data-slot=control]]:mt-3",
          "[&>[data-slot=control]+[data-slot=description]]:mt-3",
          "[&>[data-slot=control]+[data-slot=error]]:mt-3",
          disabled && "opacity-50 hover:cursor-not-allowed",
          isNormalMargin && "mb-6 mt-2",
          !isNormalMargin && "mb-2",
          className,
          layout === "vertical" && "flex flex-col",
          layout === "horizontal" &&
            "flex flex-row-reverse items-center justify-end",
        ),
      )}
    >
      {label ? (
        <label
          data-slot="label"
          className={clsx(
            "inline-block bg-white px-2 font-normal",
            invalid ? "text-red-500 dark:text-red-500" : "text-inherit",
            "text-base",
          )}
        >
          {label}
          {isRequired ? " *" : null}
        </label>
      ) : null}

      <Switch id={localId} {...inputProps} ref={ref} />
    </div>
  );
});

SwitchField.displayName = "SwitchField";

export { Switch, SwitchField };
