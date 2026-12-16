"use client";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@nclarity/ui/popover/component";
import { BuildingOffice2Icon } from "@heroicons/react/24/outline";
import { useRef, useState } from "react";

import type { AiFaultBuilding } from "../aiFaults.api";

/** Fields from API building object shown on hover (fixed set). */
const BUILDING_DETAILS = [
  "address",
  "country",
  "state",
  "city",
  "zipcode",
] as const satisfies readonly (keyof AiFaultBuilding)[];

function BuildingDetailsContent({ building }: { building: AiFaultBuilding }) {
  const entries = BUILDING_DETAILS.map((key) => [key, building[key]] as const);

  return (
    <div className="w-auto">
      <p className="m-0 px-4 py-3 text-sm font-semibold text-black/90">
        Building details
      </p>
      {entries.map(([key, value]) => (
        <div
          key={key}
          className="flex items-center justify-between gap-4 px-4 py-1"
        >
          <span className="m-0 min-w-0 truncate text-sm text-black/50">
            {key}
          </span>
          <span className="m-0 max-w-[12rem] shrink-0 text-right text-sm font-medium text-black/90">
            {value == null || value === "" ? "—" : String(value)}
          </span>
        </div>
      ))}
      <div className="h-2" />
    </div>
  );
}

export function ActiveInsightBuildingDetailsPopover({
  building,
  label,
}: {
  building: AiFaultBuilding;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setOpen(true), 150);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setOpen(false), 200);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        asChild
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="View building details"
          className="inline-flex min-w-0 max-w-[14rem] cursor-default items-center gap-1 border-0 bg-transparent text-xs leading-tight text-black/60 transition-colors hover:text-black/80 hover:underline"
        >
          <BuildingOffice2Icon
            aria-hidden
            className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-black/40"
          />
          <span className="min-w-0 truncate">{label}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="bottom"
        sideOffset={8}
        className="w-[min(320px,calc(100vw-2rem))] rounded-xl border border-solid border-neutral-200 bg-white p-0 shadow-lg"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <BuildingDetailsContent building={building} />
      </PopoverContent>
    </Popover>
  );
}
