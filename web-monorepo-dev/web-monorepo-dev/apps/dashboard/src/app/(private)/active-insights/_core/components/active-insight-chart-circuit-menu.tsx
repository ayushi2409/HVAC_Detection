"use client";

import { Button } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { useState } from "react";

type CircuitOption = {
  value: number;
  label: string;
};

type ActiveInsightChartCircuitMenuProps = {
  circuitOptions: CircuitOption[];
  selectedCircuits: ReadonlySet<number>;
  onToggle: (circuit: number) => void;
};

export function ActiveInsightChartCircuitMenu(
  props: ActiveInsightChartCircuitMenuProps,
) {
  const { circuitOptions, selectedCircuits, onToggle } = props;
  const [open, setOpen] = useState(false);

  if (circuitOptions.length <= 1) {
    return null;
  }

  const selectedCount = selectedCircuits.size;
  const totalCount = circuitOptions.length;
  const selectionLabel =
    selectedCount === 1 ? "Circuit Selected" : "Circuits Selected";
  const buttonLabel = `${selectionLabel} (${selectedCount}/${totalCount})`;

  return (
    <DropdownMenu open={open} modal={false} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outlined"
          size="small"
          className="z-10 whitespace-nowrap bg-white"
          aria-label={`${selectionLabel}, ${selectedCount} of ${totalCount}`}
        >
          {buttonLabel}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="max-h-72 min-w-[10rem] gap-0 p-1"
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        {circuitOptions.map((option) => (
          <DropdownMenuCheckboxItem
            key={option.value}
            checked={selectedCircuits.has(option.value)}
            className="!py-1 !pl-7 !pr-2 !text-xs !leading-snug [&_svg]:!h-3 [&_svg]:!w-3"
            onSelect={(event) => event.preventDefault()}
            onCheckedChange={() => onToggle(option.value)}
          >
            {option.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
