import {
  Button as HeadlessButton,
  type ButtonProps as HeadlessButtonProps,
} from "@headlessui/react";
import { cva } from "class-variance-authority";
import { forwardRef, type ReactNode } from "react";

import { Spinner } from "../spinners/components";
import { cn } from "../utils";

export type ButtonProps = Omit<HeadlessButtonProps, "children"> & {
  children?: ReactNode;
  isFullWidth?: boolean;
  isLoading?: boolean;
  variant?: "filled" | "outlined" | "secondary";
  size?: "small" | "medium";
  color?: "danger" | "default";
};

const styles = {
  filled: [
    // Optical border, implemented as the button background to avoid corner artifacts
    "bg-brand-500 border-brand-500 border-solid border shadow-md",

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
    "border-brand-500/50 text-brand data-[active]:border-brand-500/50 data-[active]:inset-none bg-white",
    "data-[hover]:border-brand-500 data-[hover]:bg-brand-600/5 dark:border-brand/15",
  ],
  secondary: [
    "shadow-md",
    "inset-0 border-gray-300 border-solid border text-black/80 data-[active]:border-gray-500/50 data-[active]:inset-none bg-white",
    "data-[hover]:border-gray-500 data-[hover]:bg-gray-600/5 dark:border-gray-500/15 bg-transparent",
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
  color: {
    default: [],
    danger: [
      "border-red-500 text-red-500 data-[active]:border-red-500/50",
      "data-[active]:inset-brand-700 data-[hover]:border-red-500",
      "data-[hover]:bg-red-600/5 dark:border-red/15",
    ],
  },
};

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-transparent border-gray-200 text-black/80 shadow-sm hover:bg-gray-200/50",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      children,
      className,
      variant,
      isFullWidth,
      isLoading = false,
      size = "medium",
      color = "default",
      disabled,
      ...props
    },
    ref,
  ) {
    const variantClassNames = styles[variant ?? "filled"];
    const sizeClassNames = styles.size[size];
    const colorClassNames = styles.color[color];

    return (
      <HeadlessButton
        ref={ref}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={cn(
          // Base
          "relative isolate inline-flex items-center justify-center gap-x-2",
          "rounded-md border font-sans font-semibold",
          "data-[hover]:cursor-pointer",
          "transition-all duration-200 ease-in-out",

          // Focus
          "data-[focus]:outline-brand-500 focus:outline-none data-[focus]:outline data-[focus]:outline-2 data-[focus]:outline-offset-1",

          // Disabled
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",

          // // Icon
          // "[&>[data-slot=icon]]:size-5 [&>[data-slot=icon]]:sm:size-4 forced-colors:[--btn-icon:ButtonText] forced-colors:data-[hover]:[--btn-icon:ButtonText] [&>[data-slot=icon]]:-mx-0.5 [&>[data-slot=icon]]:my-0.5 [&>[data-slot=icon]]:shrink-0 [&>[data-slot=icon]]:text-[--btn-icon] [&>[data-slot=icon]]:sm:my-1",
          variantClassNames,
          sizeClassNames,
          colorClassNames,
          isFullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {isLoading ? <Spinner size="small" /> : null}
        {children}
      </HeadlessButton>
    );
  },
);
