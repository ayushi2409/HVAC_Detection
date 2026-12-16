"use client";

import * as TogglePrimitive from "@radix-ui/react-toggle";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import * as React from "react";

const toggleVariants = cva(
  [
    "inline-flex isolate items-center justify-center rounded-md font-bold appearance-none",
    "border-none hover:cursor-pointer duration-200 ease-in-out data-[active]:inset-none",
    "transition-colors focus-visible:outline-none focus-visible:ring-2 bg-transparent",
    "focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        default: "",
      },
      size: {
        default: "h-8 px-2 text-base",
        sm: "h-9 px-2.5 text-sm",
        lg: "h-11 px-5 text-base",
      },
      color: {
        default:
          "text-brand data-[active]:border-brand-500/50 hover:bg-brand-200/25 hover:text-brand-500/75 focus-visible:ring-brand-500 data-[state=on]:bg-brand-500 data-[state=on]:text-white data-[state=on]:border-brand-500",
        light:
          "text-brand data-[active]:border-brand-500/50 hover:bg-brand-50/75 hover:text-brand-900 focus-visible:ring-brand-500 data-[state=on]:bg-brand-50/25 data-[state=on]:text-brand-900 data-[state=on]:border-brand-100",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      color: "default",
    },
  },
);

const Toggle = React.forwardRef<
  React.ElementRef<typeof TogglePrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> &
    VariantProps<typeof toggleVariants>
>(({ className, variant, size, color, ...props }, ref) => (
  <TogglePrimitive.Root
    ref={ref}
    className={clsx(toggleVariants({ variant, size, color, className }))}
    {...props}
  />
));

Toggle.displayName = TogglePrimitive.Root.displayName;

export { Toggle, toggleVariants };
