import clsx from "clsx";
import * as React from "react";
import { forwardRef, useId } from "react";
import { twMerge } from "tailwind-merge";

type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement> & {
  className?: string;
};

type TextAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  margin?: "dense" | "normal";
  isFullWidth?: boolean;
  isRequired?: boolean;
  label?: string;
  labelTrailing?: React.ReactNode;
  LabelProps?: LabelProps;
  helperText?: string;
  invalid?: boolean;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  function Textarea(props, ref) {
    const {
      isFullWidth,
      isRequired,
      label,
      labelTrailing,
      helperText,
      className,
      invalid,
      disabled,
      LabelProps,
      margin = "normal",
      id: idProp,
      ...textareaProps
    } = props;

    const { className: labelClassName, ...labelProps } = LabelProps ?? {};
    const fallbackId = useId();
    const id = idProp ?? fallbackId;
    const isNormalMargin = margin === "normal";
    const renderLabel = () => {
      if (!label) return null;

      if (labelTrailing) {
        return (
          <div
            data-slot="label"
            className="flex w-full items-center justify-between"
          >
            <label
              htmlFor={id}
              className={twMerge(
                clsx(
                  "text-sm font-normal text-inherit",
                  invalid && "text-red-500 dark:text-red-500",
                ),
                labelClassName,
              )}
              {...labelProps}
            >
              {label}
              {isRequired ? " *" : null}
            </label>
            {labelTrailing}
          </div>
        );
      }

      return (
        <label
          htmlFor={id}
          data-slot="label"
          className={twMerge(
            clsx(
              "absolute -top-2 left-2 inline-block bg-white px-2 text-sm font-normal",
              invalid ? "text-red-500 dark:text-red-500" : "text-inherit",
            ),
            labelClassName,
          )}
          {...labelProps}
        >
          {label}
          {isRequired ? " *" : null}
        </label>
      );
    };

    return (
      <fieldset
        className={clsx(
          "relative border-none p-0",
          isFullWidth && "w-full",
          "[&>[data-slot=label]+[data-slot=control]]:mt-3",
          "[&>[data-slot=label]+[data-slot=description]]:mt-1",
          "[&>[data-slot=description]+[data-slot=control]]:mt-3",
          "[&>[data-slot=control]+[data-slot=description]]:mt-3",
          "[&>[data-slot=control]+[data-slot=error]]:mt-3",
          disabled && "opacity-50 hover:cursor-not-allowed",
          isNormalMargin && "mb-6 mt-2",
          !isNormalMargin && "mb-2",
          className,
        )}
      >
        {renderLabel()}
        <textarea
          ref={ref}
          id={id}
          disabled={disabled}
          required={isRequired}
          className={clsx(className, [
            // Basic layout
            "block w-full appearance-none rounded-md bg-white",
            "shadow-sm",

            // Size
            "px-[calc(theme(spacing[3.5])-1px)] py-3",

            // Typography
            "font-sans text-inherit placeholder:text-gray-400 dark:text-white",
            "text-lg placeholder:text-sm",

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

            //border
            "border-none",
            "ring-1 ring-inset ring-gray-300",
          ])}
          {...textareaProps}
        />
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
      </fieldset>
    );
  },
);
