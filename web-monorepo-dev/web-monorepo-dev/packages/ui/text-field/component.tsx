"use client";

import {
  Field as HeadlessField,
  Input as HeadlessInput,
  Label as HeadlessLabel,
  InputProps,
  LabelProps,
} from "@headlessui/react";
import { EyeIcon } from "@heroicons/react/24/solid";
import clsx from "clsx";
import { forwardRef, useId, useState } from "react";
import { twMerge } from "tailwind-merge";

type TextFieldProps = Omit<InputProps, "className"> & {
  className?: string;
  isFullWidth?: boolean;
  isRequired?: boolean;
  label?: string;
  margin?: "dense" | "normal";
  helperText?: string;
  LabelProps?: Omit<LabelProps, "children"> & { className?: string };
  fieldSize?: "small" | "medium";
  inputClassName?: string;
  icon?: React.ReactNode;
  iconPosition?: "start" | "end";
  type?:
    | "email"
    | "number"
    | "password"
    | "search"
    | "tel"
    | "text"
    | "url"
    | DateType;
};

const dateTypes = ["date", "datetime-local", "month", "time", "week"];

type DateType = (typeof dateTypes)[number];

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(props, ref) {
    const {
      LabelProps,
      className,
      type,
      required: isRequired,
      label,
      helperText,
      invalid,
      isFullWidth,
      disabled,
      margin = "normal",
      fieldSize = "medium" as "small" | "medium",
      inputClassName,
      icon,
      iconPosition = "start",
      id: idProp,
      ...inputProps
    } = props;

    const { className: labelClassName, ...labelProps } = LabelProps ?? {};
    const fallbackId = useId();
    const id = idProp ?? fallbackId;
    const isNormalMargin = margin === "normal";

    const [showPassword, setShowPassword] = useState(false);

    const handlePasswordVisibility = () => {
      setShowPassword(!showPassword);
    };

    return (
      <HeadlessField
        className={twMerge(
          "relative",
          isFullWidth && "w-full",
          "flex flex-col pt-3",
          disabled && "opacity-50 hover:cursor-not-allowed",
          isNormalMargin && "mb-6 mt-2",
          !isNormalMargin && "mb-2",
          className,
        )}
      >
        {label ? (
          <HeadlessLabel
            data-slot="label"
            htmlFor={id}
            className={twMerge(
              clsx(
                "absolute left-2 top-0.5 z-10 inline-block bg-white px-2 font-normal",
                invalid ? "text-red-500 dark:text-red-500" : "text-black/60",
                fieldSize === "medium" && "text-sm",
                fieldSize === "small" && "text-xs",
              ),
              labelClassName,
            )}
            {...labelProps}
          >
            {label}
            {isRequired ? " *" : null}
          </HeadlessLabel>
        ) : null}

        <div className="relative w-full">
          {icon ? (
            <span
              className={clsx(
                "pointer-events-none absolute inset-y-0 z-10 flex items-center text-gray-400",
                iconPosition === "start" && "left-3",
                iconPosition === "end" && "right-3",
              )}
            >
              {icon}
            </span>
          ) : null}

          <HeadlessInput
            ref={ref}
            id={id}
            invalid={invalid}
            data-slot="control"
            type={type === "password" && showPassword ? "text" : type}
            disabled={disabled}
            placeholder={label}
            className={twMerge(
              // Date classes
              type &&
                dateTypes.includes(type) && [
                  "[&::-webkit-datetime-edit-fields-wrapper]:p-0",
                  "[&::-webkit-date-and-time-value]:min-h-[1.5em]",
                  "[&::-webkit-datetime-edit]:inline-flex",
                  "[&::-webkit-datetime-edit]:p-0",
                  "[&::-webkit-datetime-edit-year-field]:p-0",
                  "[&::-webkit-datetime-edit-month-field]:p-0",
                  "[&::-webkit-datetime-edit-day-field]:p-0",
                  "[&::-webkit-datetime-edit-hour-field]:p-0",
                  "[&::-webkit-datetime-edit-minute-field]:p-0",
                  "[&::-webkit-datetime-edit-second-field]:p-0",
                  "[&::-webkit-datetime-edit-millisecond-field]:p-0",
                  "[&::-webkit-datetime-edit-meridiem-field]:p-0",
                ],

              // Basic layout
              "block w-full max-w-[calc(100%_-_1px)] appearance-none truncate rounded-md bg-white",
              "font-normal shadow-sm",

              // Size
              fieldSize === "medium" && [
                "py-3 sm:py-[calc(theme(spacing[2])-1px)]",
                icon && iconPosition === "start"
                  ? "pl-10"
                  : "pl-[calc(theme(spacing[3.5])-1px)] sm:pl-[calc(theme(spacing[3])-1px)]",
                (icon && iconPosition === "end") || type === "password"
                  ? "pr-10"
                  : "pr-[calc(theme(spacing[3.5])-1px)] sm:pr-[calc(theme(spacing[3])-1px)]",
              ],
              fieldSize === "small" && [
                "py-[calc(theme(spacing[1.5])-1px)]",
                icon && iconPosition === "start"
                  ? "pl-10"
                  : "pl-[calc(theme(spacing[3])-1px)]",
                (icon && iconPosition === "end") || type === "password"
                  ? "pr-10"
                  : "pr-[calc(theme(spacing[3])-1px)]",
              ],

              // Typography
              "placeholder:text-gray-400 dark:text-white",
              fieldSize === "small"
                ? "min-h-[2.25rem] text-sm placeholder:text-sm"
                : "",
              fieldSize === "medium" ? "text-base placeholder:text-sm" : "",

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

              // Invalid state and Disabled state
              "data-[invalid]:data-[hover]:ring-red-500 data-[invalid]:ring-red-500 data-[invalid]:dark:ring-red-500 data-[invalid]:data-[hover]:dark:ring-red-500",
              "data-[disabled]:border-zinc-950/20 data-[disabled]:bg-gray-200 dark:data-[hover]:data-[disabled]:border-white/15 data-[disabled]:dark:border-white/15 data-[disabled]:dark:bg-white/[2.5%]",
              inputClassName,
            )}
            {...inputProps}
          />

          {type === "password" ? (
            <EyeIcon
              data-testid="toggle-password-visibility"
              title="Show password"
              className={clsx(
                "absolute right-2 top-1/2 h-5 w-5 -translate-y-1/2",
                "border-none bg-transparent p-0",
                "hover:text-brand",
                { "text-brand": showPassword },
                { "text-gray-400": !showPassword },
              )}
              onClick={handlePasswordVisibility}
            />
          ) : null}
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
  },
);
