"use client";

import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { cva, type VariantProps } from "class-variance-authority";
import clsx from "clsx";
import React from "react";

type ToggleGroupProps = React.ComponentPropsWithoutRef<
  typeof ToggleGroupPrimitive.Root
> &
  Pick<VariantProps<typeof toggleVariants>, "appearance">;

type ToggleGroupItemProps = React.ComponentPropsWithoutRef<
  typeof ToggleGroupPrimitive.Item
> &
  Pick<VariantProps<typeof toggleVariants>, "appearance">;

const toggleVariants = cva(
  [
    "inline-flex items-center justify-center text-sm font-medium appearance-none",
    "border-none hover:cursor-pointer duration-200 ease-in-out transition-all",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      appearance: {
        default: [
          "rounded-md px-3 h-8 bg-transparent",
          "text-brand data-[state=on]:bg-brand-100 data-[state=on]:text-brand data-[state=on]:bg-opacity-20",
          "hover:bg-brand-200/25",
        ].join(" "),
        segmented: [
          "flex-1 px-6 py-2 h-10",
          "bg-white text-neutral-800 border border-solid border-gray-200",
          "data-[state=on]:bg-brand-600 data-[state=on]:text-white",
          "transition-all duration-300 ease-in-out",
          "hover:bg-gray-50",
          "data-[state=on]:shadow-md data-[state=on]:scale-[1.02]",
        ].join(" "),
      },
      size: {
        default: "",
        sm: "h-9 px-2.5",
        lg: "h-11 px-5",
      },
    },
    defaultVariants: {
      appearance: "default",
      size: "default",
    },
  },
);

const ToggleGroup = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Root>,
  ToggleGroupProps
>(({ className, children, appearance = "default", ...props }, ref) => (
  <ToggleGroupPrimitive.Root
    ref={ref}
    className={clsx(
      appearance === "segmented" &&
        "inline-flex rounded-md border border-gray-200 bg-white p-[2px] shadow-sm",
      className,
    )}
    {...props}
  >
    {React.Children.map(children, (child, idx) => {
      if (!React.isValidElement(child)) return child;
      if (appearance !== "segmented") return child;

      return React.cloneElement(
        child as React.ReactElement<ToggleGroupItemProps>,
        {
          appearance,
          className: clsx(
            idx === 0 ? "first:rounded-l-md" : "-ml-px",
            idx === React.Children.count(children) - 1
              ? "last:rounded-r-md"
              : "",
            (
              child.props as React.ComponentPropsWithoutRef<
                typeof ToggleGroupPrimitive.Item
              >
            ).className,
          ),
        },
      );
    })}
  </ToggleGroupPrimitive.Root>
));

const ToggleGroupItem = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item> &
    VariantProps<typeof toggleVariants>
>(({ className, appearance, size, ...props }, ref) => (
  <ToggleGroupPrimitive.Item
    ref={ref}
    className={clsx(toggleVariants({ appearance, size }), className)}
    {...props}
  />
));

ToggleGroup.displayName = "ToggleGroup";
ToggleGroupItem.displayName = "ToggleGroupItem";

export { ToggleGroup, ToggleGroupItem };
