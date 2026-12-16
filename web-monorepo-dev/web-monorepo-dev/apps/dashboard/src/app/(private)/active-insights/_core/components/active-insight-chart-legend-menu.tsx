"use client";

import { Button } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { useState } from "react";

type LegendItem = {
  key: string;
  label: string;
  visible: boolean;
};

type ActiveInsightChartLegendMenuProps = {
  legendItems: LegendItem[];
  onToggle: (key: string) => void;
};

export function ActiveInsightChartLegendMenu(
  props: ActiveInsightChartLegendMenuProps,
) {
  const { legendItems, onToggle } = props;
  const [open, setOpen] = useState(false);

  if (legendItems.length === 0) {
    return null;
  }

  return (
    <DropdownMenu open={open} modal={false} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outlined"
          size="small"
          className="z-10 whitespace-nowrap bg-white"
          aria-label="Select chart legends"
        >
          Legends
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="max-h-72 min-w-[12rem] gap-0 p-1"
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        {legendItems.map((item) => (
          <DropdownMenuCheckboxItem
            key={item.key}
            checked={item.visible}
            className="!py-1 !pl-7 !pr-2 !text-xs !leading-snug [&_svg]:!h-3 [&_svg]:!w-3"
            onSelect={(event) => event.preventDefault()}
            onCheckedChange={() => onToggle(item.key)}
          >
            {item.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
