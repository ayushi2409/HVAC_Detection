import {
  Button as HeadlessButton,
  type ButtonProps as HeadlessButtonProps,
} from "@headlessui/react";
import clsx from "clsx";
import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";

export type IconButtonProps = HeadlessButtonProps & {
  variant?: "filled" | "outlined";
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
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function Button({ children, className, variant, ...props }, ref) {
    const variantClassNames = styles[variant ?? "filled"];

    return (
      <HeadlessButton
        ref={ref}
        className={twMerge(
          clsx(
            ...[
              // Base
              "relative isolate inline-flex items-center justify-center",
              "gap-x-2 rounded-full border font-sans text-base font-semibold",
              "data-[hover]:cursor-pointer",
              "transition-all duration-200 ease-in-out",

              // Sizing
              "p-[calc(theme(spacing[2])-1px)]",

              // Focus
              "data-[focus]:outline-brand-500 focus:outline-none data-[focus]:outline data-[focus]:outline-2 data-[focus]:outline-offset-1",

              // Disabled
              "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",

              // // Icon
              // "[&>[data-slot=icon]]:size-5 [&>[data-slot=icon]]:sm:size-4 forced-colors:[--btn-icon:ButtonText] forced-colors:data-[hover]:[--btn-icon:ButtonText] [&>[data-slot=icon]]:-mx-0.5 [&>[data-slot=icon]]:my-0.5 [&>[data-slot=icon]]:shrink-0 [&>[data-slot=icon]]:text-[--btn-icon] [&>[data-slot=icon]]:sm:my-1",
            ],
            ...variantClassNames,
            className,
          ),
        )}
        {...props}
      >
        {children}
      </HeadlessButton>
    );
  },
);
