"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import clsx from "clsx";
import React from "react";

import { Appear } from "../transitions/components";

type TooltipProps = Omit<
  React.ComponentProps<typeof TooltipPrimitive.Content>,
  "title"
> & {
  title: React.ReactNode;
  variant?: "white" | "grey";
  fixedHeight?: boolean;
};

export const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      className,
      children,
      title,
      variant = "grey",
      fixedHeight = true,
      ...props
    },
    ref,
  ) => {
    const isWhite = variant === "white";

    return (
      <TooltipPrimitive.Provider>
        <TooltipPrimitive.Root>
          <TooltipPrimitive.Trigger asChild>
            {children}
          </TooltipPrimitive.Trigger>

          <TooltipPrimitive.Portal>
            <Appear open>
              <TooltipPrimitive.Content ref={ref} asChild {...props}>
                <div
                  className={clsx(
                    "z-50 max-w-xs overflow-auto whitespace-pre-line break-words rounded-md px-3 py-2 text-xs font-medium shadow-lg",
                    isWhite
                      ? "bg-white text-gray-900"
                      : "bg-gray-800 text-white",
                    fixedHeight && "flex h-8 items-center",
                    className,
                  )}
                >
                  {title}
                  <TooltipPrimitive.Arrow
                    className={isWhite ? "fill-white" : "fill-gray-800"}
                  />
                </div>
              </TooltipPrimitive.Content>
            </Appear>
          </TooltipPrimitive.Portal>
        </TooltipPrimitive.Root>
      </TooltipPrimitive.Provider>
    );
  },
);

Tooltip.displayName = "Tooltip";
