import { Badge } from "@nclarity/ui";
import { CheckIcon } from "@heroicons/react/24/outline";
import React from "react";

export interface SiteEntryProps {
  site: string;
  equipment: string;
  children: React.ReactNode;
}

export function SiteEntry({ site, equipment, children }: SiteEntryProps) {
  return (
    <div className="flex flex-col rounded-md border-2 border-solid border-gray-200 p-4">
      <div className="flex items-center justify-between ">
        <div className="flex w-3/5 flex-col gap-2">
          <h2 className="m-0 text-xl font-bold">{site}</h2>
          <p className="m-0 text-base font-normal text-gray-900">{equipment}</p>
        </div>
        <Badge color="green" className="flex items-center gap-2">
          <CheckIcon className="h-4 w-4" />
          linked
        </Badge>
      </div>
      <div className="mt-2 rounded-xl border-2 border-solid border-gray-200 p-0 pb-4">
        {children}
      </div>
    </div>
  );
}
