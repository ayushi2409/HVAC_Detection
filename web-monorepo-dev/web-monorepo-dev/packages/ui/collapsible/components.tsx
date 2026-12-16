"use client";

import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";
import React from "react";

import { SlideTopDown } from "../transitions/components";

const Collapsible = CollapsiblePrimitive.Root;

const CollapsibleTrigger = CollapsiblePrimitive.CollapsibleTrigger;

const CollapsibleContent = React.forwardRef<
  React.ElementRef<typeof CollapsiblePrimitive.CollapsibleContent>,
  React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.CollapsibleContent>
>((props, ref) => {
  return (
    <SlideTopDown open>
      <CollapsiblePrimitive.CollapsibleContent {...props} ref={ref} />
    </SlideTopDown>
  );
});

CollapsibleContent.displayName = "CollapsibleContent";

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
