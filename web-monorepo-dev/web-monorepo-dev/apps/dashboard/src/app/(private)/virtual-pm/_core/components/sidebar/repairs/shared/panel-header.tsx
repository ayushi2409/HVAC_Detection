"use client";

import { IconButton } from "@nclarity/ui";
import { ChevronLeftIcon } from "@heroicons/react/24/solid";
import type { ReactNode } from "react";

type PanelHeaderProps = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  trailing?: ReactNode;
};

export function PanelHeader({
  title,
  subtitle,
  onBack,
  trailing,
}: PanelHeaderProps) {
  return (
    <div className="flex items-start justify-between border-0 border-b border-solid border-gray-200 px-4 py-3">
      <div className="flex min-w-0 items-start gap-2">
        <IconButton
          variant="outlined"
          aria-label="Back"
          className="-ml-1 mt-0.5 h-7 w-7 border-0 p-0 shadow-none"
          onClick={onBack}
        >
          <ChevronLeftIcon className="h-5 w-5 text-gray-700" />
        </IconButton>
        <div className="min-w-0">
          <p className="m-0 truncate text-base font-medium text-gray-900">
            {title}
          </p>
          {subtitle ? (
            <p className="m-0 truncate text-xs text-gray-500">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {trailing ? <div className="ml-2 shrink-0">{trailing}</div> : null}
    </div>
  );
}
