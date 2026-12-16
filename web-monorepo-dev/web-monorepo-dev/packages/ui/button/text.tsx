import {
  Button as HeadlessButton,
  type ButtonProps as HeadlessButtonProps,
} from "@headlessui/react";
import clsx from "clsx";
import { forwardRef } from "react";

export type TextButtonProps = HeadlessButtonProps & {
  variant?: "filled" | "outlined" | "danger" | "secondary";
  size?: "small" | "medium";
  isFullWidth?: boolean;
  color?: "default" | "danger";
};

const styles = {
  filled: [
    // Optical border, implemented as the button background to avoid corner artifacts
    "bg-brand-500 border-brand-500 border-solid border shadow-mui",

    // text color
    "text-white dark:text-white",

    // Disabled
    "data-[disabled]:shadow-none",

    // active styles
    "data-[active]:inset-brand-700 data-[active]:inset-solid",

    // hover styles
    "data-[hover]:bg-brand-800",
  ],
  outlined: [
    // Base
    "border-0 text-brand data-[active]:border-brand-500/50 data-[active]:inset-none bg-transparent",
    "data-[hover]:border-brand-500 data-[hover]:bg-brand-600/5 dark:border-brand/15",
  ],
  danger: [
    // Base
    "border-0 text-red-500 data-[active]:border-red-500/50 data-[active]:inset-none bg-transparent",
    "data-[hover]:border-red-500 data-[hover]:bg-red-500/5 dark:border-red-500/15",
  ],
  secondary: [
    // Base
    "border-0 text-gray-500 data-[active]:border-gray-500/50 data-[active]:inset-none bg-gray-100",
    "data-[hover]:border-gray-500 data-[hover]:bg-gray-500/5 dark:border-gray-500/15",
  ],
  size: {
    small: [
      "text-sm",
      "px-[calc(theme(spacing[2])-1px)] py-[calc(theme(spacing[1.5])-1px)]",
    ],
    medium: [
      "text-base",
      "sm:text-md px-[calc(theme(spacing[3.5])-1px)] py-[calc(theme(spacing[2.5])-1px)] sm:px-[calc(theme(spacing.4)-1px)] sm:py-[calc(theme(spacing[2])-1px)]",
    ],
  },
};

export const TextButton = forwardRef<HTMLButtonElement, TextButtonProps>(
  function Button(
    {
      children,
      className,
      variant = "filled",
      size = "medium",
      isFullWidth = false,
      ...props
    },
    ref,
  ) {
    const variantClassNames = styles[variant];
    const sizeClassNames = styles.size[size];

    return (
      <HeadlessButton
        ref={ref}
        className={clsx(
          className,
          ...[
            // Base
            "relative isolate inline-flex items-center justify-center",
            "gap-x-2 rounded-md border font-sans text-base font-semibold",
            "data-[hover]:cursor-pointer",
            "transition-all duration-200 ease-in-out",
            isFullWidth && "w-full",

            // Focus
            "data-[focus]:outline-brand-500 focus:outline-none data-[focus]:outline data-[focus]:outline-2 data-[focus]:outline-offset-1",

            // Disabled
            "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",

            // // Icon
            // "[&>[data-slot=icon]]:size-5 [&>[data-slot=icon]]:sm:size-4 forced-colors:[--btn-icon:ButtonText] forced-colors:data-[hover]:[--btn-icon:ButtonText] [&>[data-slot=icon]]:-mx-0.5 [&>[data-slot=icon]]:my-0.5 [&>[data-slot=icon]]:shrink-0 [&>[data-slot=icon]]:text-[--btn-icon] [&>[data-slot=icon]]:sm:my-1",
          ],
          ...sizeClassNames,
          ...variantClassNames,
        )}
        {...props}
      >
        {children}
      </HeadlessButton>
    );
  },
);
