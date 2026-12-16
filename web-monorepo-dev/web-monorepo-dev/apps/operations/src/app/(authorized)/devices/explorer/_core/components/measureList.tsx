"use client";

import { useQuery } from "@tanstack/react-query";
import clsx from "classnames";

import { equipmentExplorerQueryKeys } from "@/app/(authorized)/devices/explorer/_core/queryKeys";
import { ChartService } from "@/app/(authorized)/devices/explorer/_core/service";

export function MeasuresList() {
  const measuresList = useQuery({
    queryKey: equipmentExplorerQueryKeys.listAllMeasures,
    queryFn: ChartService.getMeasurements,
  });

  if (!measuresList.data) {
    return null;
  }

  return (
    <ul className="-mx-4 -mb-4 flex max-h-[300px] flex-1 list-none flex-col space-y-1 overflow-y-auto overflow-x-hidden p-0">
      {Object.entries(measuresList.data).map(([key, measure]) => (
        <li key={key}>
          <button
            type="button"
            className={clsx(
              "hover:text-brand-600 bg-transparent text-black/80 hover:bg-gray-50",
              "group flex w-full items-center justify-start gap-x-3 rounded-md border-none px-4 py-2 font-sans text-sm",
              "active:outline-brand-500 focus:outline-brand-500 leading-6 no-underline hover:cursor-pointer",
            )}
          >
            <div className="flex flex-col items-start justify-start">
              <p className="m-0 text-left font-medium">{measure.key}</p>
              <p className="m-0 text-left text-xs leading-4">{measure.text}</p>
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
