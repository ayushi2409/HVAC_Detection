import {
  Field as HeadlessField,
  Input as HeadlessInput,
  Label as HeadlessLabel,
  InputProps,
  LabelProps,
} from "@headlessui/react";
import clsx from "clsx";
import React from "react";

type DebouncedTextFieldProps = Omit<InputProps, "onChange"> & {
  isFullWidth?: boolean;
  isRequired?: boolean;
  label?: string;
  margin?: "dense" | "normal";
  helperText?: string;
  LabelProps?: Omit<LabelProps, "children"> & { className?: string };
  fieldSize?: "small" | "medium";
  type?: "email" | "number" | "password" | "search" | "tel" | "text" | "url";
  debounce?: number;
  onChange?: (value: string) => void;
  value: string;
};

export const DebouncedTextField = React.forwardRef<
  HTMLInputElement,
  DebouncedTextFieldProps
>(function DebouncedInput(allProps, ref) {
  const {
    value: initialValue,
    onChange,
    debounce = 500,
    LabelProps,
    margin,
    fieldSize,
    isFullWidth,
    disabled,
    className,
    invalid,
    isRequired,
    type,
    helperText,
    label,
    ...inputProps
  } = allProps;
  const [value, setValue] = React.useState(initialValue);
  const { className: labelClassName, ...labelProps } = LabelProps ?? {};
  const isNormalMargin = margin === "normal";
  const isMedium = fieldSize === "medium";

  React.useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      if (onChange) {
        onChange(value);
      }
    }, debounce);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <HeadlessField
      className={clsx(
        "relative",
        isFullWidth && "w-full",
        "[&>[data-slot=label]+[data-slot=control]]:mt-3",
        "[&>[data-slot=label]+[data-slot=description]]:mt-1",
        "[&>[data-slot=description]+[data-slot=control]]:mt-3",
        "[&>[data-slot=control]+[data-slot=description]]:mt-3",
        "[&>[data-slot=control]+[data-slot=error]]:mt-3",
        disabled && "opacity-50 hover:cursor-not-allowed",
        isMedium && isNormalMargin && "mb-6 mt-2",
        isMedium && !isNormalMargin && "mb-2",
        fieldSize === "small" && "my-2",
        className,
      )}
    >
      {label ? (
        <HeadlessLabel
          data-slot="label"
          className={clsx(
            labelClassName,
            "absolute -top-2 left-2 inline-block bg-white px-2 font-normal",
            invalid ? "text-red-500 dark:text-red-500" : "text-inherit",
            fieldSize === "medium" && "text-sm",
            fieldSize === "small" && "text-xs",
          )}
          {...labelProps}
        >
          {label}
          {isRequired ? " *" : null}
        </HeadlessLabel>
      ) : null}
      <div>
        <HeadlessInput
          ref={ref}
          invalid={invalid}
          type={type}
          disabled={disabled}
          className={clsx([
            // Basic layout
            "block h-11 w-full appearance-none rounded-md bg-white p-2",
            "shadow-sm",

            // Size
            fieldSize === "medium" &&
              "px-[calc(theme(spacing[3.5])-1px)] py-3 sm:px-[calc(theme(spacing[3])-1px)] sm:py-[calc(theme(spacing[2])-1px)]",
            fieldSize === "small" &&
              "px-[calc(theme(spacing[3])-1px)] py-[calc(theme(spacing[1.5])-1px)]",

            // Typography
            "font-sans text-inherit placeholder:text-gray-400 dark:text-white",
            fieldSize === "small" && "text-sm placeholder:text-xs",
            fieldSize === "medium" && "text-lg placeholder:text-sm",

            // Border
            "border-none",
            "ring-1 ring-inset ring-gray-300",

            // Background color
            "bg-transparent dark:bg-white/5",

            // Hide default focus styles
            "focus:outline-none",
            "focus:ring-brand focus:ring-2 focus:ring-inset",

            // hover styles
            "hover:ring-gray-400 dark:hover:ring-white/20",

            // Invalid state
            "data-[invalid]:data-[hover]:ring-red-500 data-[invalid]:ring-red-500 data-[invalid]:dark:ring-red-500 data-[invalid]:data-[hover]:dark:ring-red-500",

            // Disabled state
            "data-[disabled]:border-zinc-950/20 dark:data-[hover]:data-[disabled]:border-white/15 data-[disabled]:dark:border-white/15 data-[disabled]:dark:bg-white/[2.5%]",
          ])}
          onChange={(e) => setValue(e.target.value)}
          {...inputProps}
        />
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
    </HeadlessField>
  );
});
