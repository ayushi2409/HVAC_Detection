"use client";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@nclarity/ui/popover/component";
import { WrenchScrewdriverIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useRef, useState } from "react";

import { useActiveInsightUnitSystemProfile } from "../hooks/useActiveInsightUnitSystemProfile";
import type { SystemProfileRow } from "../mapSystemProfileRows";

function SystemProfileContent({
  rows,
  hasProfile,
  isLoading,
  isError,
}: {
  rows: SystemProfileRow[];
  hasProfile: boolean;
  isLoading: boolean;
  isError: boolean;
}) {
  if (isLoading) {
    return (
      <p className="m-0 px-4 py-3 text-sm text-black/45">
        Loading system profile…
      </p>
    );
  }

  if (isError) {
    return (
      <p className="m-0 px-4 py-3 text-sm text-black/45">
        Unable to load system profile.
      </p>
    );
  }

  if (!hasProfile) {
    return (
      <p className="m-0 px-4 py-3 text-sm text-black/45">
        No system profile available.
      </p>
    );
  }

  return (
    <div className="w-auto">
      <p className="m-0 px-4 py-3 text-sm font-semibold text-black/90">
        System profile
      </p>
      {rows.map(({ label, value }) => (
        <div
          key={label}
          className="flex items-center justify-between gap-4 px-4 py-1"
        >
          <span className="m-0 min-w-0 truncate text-sm text-black/50">
            {label}
          </span>
          <span className="m-0 max-w-[12rem] shrink-0 text-right text-sm font-medium text-black/90">
            {value}
          </span>
        </div>
      ))}
      <div className="h-2" />
    </div>
  );
}

export function ActiveInsightUnitDetailsPopover({
  equipmentId,
  equipmentProfileId,
  href,
  label,
}: {
  equipmentId: string;
  equipmentProfileId: string;
  href: string;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { rows, hasProfile, isLoading, isError } =
    useActiveInsightUnitSystemProfile({
      equipmentId,
      equipmentProfileId,
      enabled: open,
    });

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
        <Link
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View system profile for ${label} (opens in a new tab)`}
          className="hover:text-brand inline-flex min-w-0 max-w-[14rem] items-center gap-1 text-xs leading-tight text-black/60 no-underline hover:underline"
        >
          <WrenchScrewdriverIcon
            aria-hidden
            className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-black/40"
          />
          <span className="min-w-0 truncate">{label}</span>
        </Link>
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
        <SystemProfileContent
          rows={rows}
          hasProfile={hasProfile}
          isLoading={isLoading}
          isError={isError}
        />
      </PopoverContent>
    </Popover>
  );
}
