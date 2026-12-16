import { CheckIcon, ClipboardIcon } from "@heroicons/react/24/solid";
import clsx from "clsx";
import { forwardRef, useId } from "react";

import { Tooltip } from "../tooltip/component";

type TextFieldProps = React.DetailedHTMLProps<
  React.HTMLProps<HTMLInputElement>,
  HTMLInputElement
> & {
  isFullWidth?: boolean;
  isRequired?: boolean;
  margin?: "dense" | "normal";
  helperText?: string;
  fieldSize?: "small" | "medium";
  type?: "text";
  invalid?: boolean;
};

export const ClipboardTextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function ClipboardTextField(props, ref) {
    const {
      className,
      type,
      isRequired,
      helperText,
      invalid,
      isFullWidth,
      disabled = true,
      margin = "normal",
      fieldSize = "medium" as "small" | "medium",
      id,
      ...inputProps
    } = props;
    const isNormalMargin = margin === "normal";
    const isMedium = fieldSize === "medium";

    const localId = useId();

    const onCopyToClipboard: React.MouseEventHandler<HTMLButtonElement> = (
      event,
    ) => {
      event.preventDefault();

      const input = document.getElementById(id ?? localId) as HTMLInputElement;

      if (!input) {
        return;
      }

      // Copy the value to the clipboard
      navigator.clipboard.writeText(input.value).then(() => {
        const successIcon = document.getElementById("success-icon");
        const defaultIcon = document.getElementById("default-icon");

        if (successIcon && defaultIcon) {
          successIcon.classList.remove("hidden");
          defaultIcon.classList.add("hidden");
        }

        setTimeout(() => {
          if (successIcon && defaultIcon) {
            successIcon.classList.add("hidden");
            defaultIcon.classList.remove("hidden");
          }
        }, 2000);
      });
    };

    return (
      <div
        className={clsx(
          "relative",
          isFullWidth && "w-full",
          "[&>[data-slot=label]+[data-slot=control]]:mt-3",
          "[&>[data-slot=label]+[data-slot=description]]:mt-1",
          "[&>[data-slot=description]+[data-slot=control]]:mt-3",
          "[&>[data-slot=control]+[data-slot=description]]:mt-3",
          "[&>[data-slot=control]+[data-slot=error]]:mt-3",
          isMedium && isNormalMargin && "mb-6 mt-2",
          isMedium && !isNormalMargin && "mb-2",
          fieldSize === "small" && "my-2",
          className,
        )}
      >
        <label htmlFor={id ?? localId} className="sr-only">
          Copy to clipboard
        </label>
        <input
          ref={ref}
          {...inputProps}
          readOnly
          disabled={disabled}
          id={id ?? localId}
          type="text"
          className={clsx(
            // Basic layout
            "block w-full appearance-none rounded-md bg-white",
            "opacity-50 shadow-sm",

            // Size
            fieldSize === "medium" &&
              "px-[calc(theme(spacing[3.5])-1px)] py-3 sm:px-[calc(theme(spacing[3])-1px)] sm:py-[calc(theme(spacing[2])-1px)]",
            fieldSize === "small" &&
              "px-[calc(theme(spacing[3])-1px)] py-[calc(theme(spacing[1.5])-1px)]",

            // Typography
            "font-sans text-gray-600 text-inherit placeholder:text-gray-400",
            fieldSize === "small" && "text-sm placeholder:text-xs",
            fieldSize === "medium" && "text-lg placeholder:text-sm",

            // Border
            "border border-solid border-gray-400",

            // Hide default focus styles
            "focus:outline-none",
            "focus:ring-brand focus:ring-2 focus:ring-current",

            // hover styles
            "hover:ring-gray-400",
          )}
        />
        <Tooltip title="Copy to clipboard">
          <button
            type="button"
            className={clsx(
              "absolute end-1  top-1/2 z-10 -translate-y-1/2",
              "rounded-md border font-sans text-base font-semibold",
              "hover:cursor-pointer",
              "transition-all duration-200 ease-in-out",
              "text-brand data-[active]:border-brand-500/50 data-[active]:inset-none border-0 bg-gray-100",
              "hover:border-brand-500 hover:bg-brand-600/5 dark:border-brand/15",

              // Sizing
              "px-2 py-1.5",

              // Focus
              "focus:outline-brand-500 focus:outline-none focus:outline focus:outline-2 focus:outline-offset-1",
              "active:outline-brand-500 active:outline-none active:outline active:outline-2 active:outline-offset-1",

              // Disabled
              "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
            )}
            onClick={onCopyToClipboard}
          >
            <span id="default-icon">
              <ClipboardIcon className="h-4 w-4" />
            </span>
            <span id="success-icon" className="hidden items-center">
              <CheckIcon className="h-4 w-4" />
            </span>
          </button>
        </Tooltip>
      </div>
    );
  },
);
