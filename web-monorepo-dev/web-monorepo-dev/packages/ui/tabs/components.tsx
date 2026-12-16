"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import clsx from "clsx";
import * as React from "react";

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={clsx(
      "inline-flex h-10 items-center justify-start rounded-md p-1",
      className,
    )}
    {...props}
  />
));

TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={clsx(
      "text-md justify-center whitespace-nowrap rounded-sm px-6 py-4 font-semibold",
      "relative inline-flex items-center",
      "transition-colors duration-200 ease-in-out",
      "hover:text-brand-600 border-none bg-transparent text-black/80",
      "hover:bg-brand-500/10 hover:cursor-pointer",
      "data-[state=active]:after:h-0.5 data-[state=active]:after:w-full",
      "data-[state=active]:after:bg-brand-500 data-[state=active]:after:content-['']",
      "data-[state=active]:after:absolute data-[state=active]:after:bottom-0",
      "data-[state=active]:text-brand-500 data-[state=active]:after:block",
      "focus-visible:ring-brand-500 focus-visible:outline-none focus-visible:ring-1",
      "disabled:pointer-events-none disabled:opacity-50",
      className,
    )}
    {...props}
  />
));

TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={clsx(
      "focus-visible:ring-brand-500",
      " focus-visible:outline-none focus-visible:ring-1",
      "data-[state=inactive]:hidden",
      className,
    )}
    {...props}
  />
));

TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
