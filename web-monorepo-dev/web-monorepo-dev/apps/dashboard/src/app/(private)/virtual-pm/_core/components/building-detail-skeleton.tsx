import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import React from "react";

function SelectionCriteriaSkeleton() {
  return (
    <div className="flex w-full shrink-0 flex-col gap-6 md:w-[320px]">
      <div className="space-y-4 rounded-xl border border-gray-200 p-5">
        <div className="h-5 w-36 animate-pulse rounded bg-gray-200" />

        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="space-y-1.5 pt-2">
            <div className="bg-gray-150 h-3.5 w-24 animate-pulse rounded bg-gray-200/80" />
            <div className="h-5 w-40 animate-pulse rounded bg-gray-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

function TelemetryAccordionSkeleton({ count }: { count: number }) {
  return (
    <div className="space-y-3.5 rounded-xl border border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <div className="h-5 w-28 animate-pulse rounded bg-gray-200" />
        <div className="h-5 w-5 animate-pulse rounded-full bg-gray-200" />
      </div>

      <div className="space-y-3 pt-2">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="flex items-center justify-between py-1">
            <div className="bg-gray-150 h-4 w-36 animate-pulse rounded bg-gray-200/80" />
            <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

function TelemetryDisplaySkeleton() {
  return (
    <div className="border-gray-150 min-w-0 flex-1 overflow-hidden rounded-xl border bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-row items-center justify-between gap-6">
        <div className="h-7 w-48 animate-pulse rounded bg-gray-200" />
        <div className="flex items-center gap-4">
          <div className="bg-gray-250 h-5 w-32 animate-pulse rounded bg-gray-200" />
          <div className="h-8 w-36 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        <SelectionCriteriaSkeleton />

        <div className="flex flex-1 flex-col gap-4">
          <TelemetryAccordionSkeleton count={6} />
          <TelemetryAccordionSkeleton count={3} />
        </div>
      </div>
    </div>
  );
}

function MaintenanceItemSkeleton() {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50/50 p-3">
      <div className="flex items-center space-x-3">
        <div className="h-8 w-8 animate-pulse rounded bg-gray-200" />
        <div className="space-y-1.5">
          <div className="h-4 w-36 animate-pulse rounded bg-gray-200" />
          <div className="bg-gray-150 h-3 w-16 animate-pulse rounded bg-gray-200/60" />
        </div>
      </div>
      <div className="h-4 w-1.5 animate-pulse rounded-full bg-gray-200" />
    </div>
  );
}

function MaintenanceSidebarSkeleton() {
  return (
    <div className="flex w-[320px] shrink-0 flex-col space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="space-y-2">
        <div className="h-6 w-32 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-48 animate-pulse rounded bg-gray-100" />
      </div>

      <div className="flex-1 space-y-3 overflow-hidden">
        {Array.from({ length: 8 }).map((_, idx) => (
          <MaintenanceItemSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
}

export function BuildingDetailSkeleton() {
  return (
    <div className="flex flex-col space-y-6">
      <div className="flex flex-row items-center justify-between">
        <div className="flex flex-row items-center space-x-4">
          <div className="bg-gray-150 flex items-center rounded-full bg-gray-200/50 p-2">
            <ChevronLeftIcon className="h-8 w-8 text-gray-300" />
          </div>

          <div className="h-10 w-44 animate-pulse rounded-full bg-gray-200" />
          <div className="h-10 w-48 animate-pulse rounded-full bg-gray-200" />
        </div>

        <div className="flex flex-row items-center space-x-3">
          <div className="h-10 w-36 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-10 w-40 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>

      <div className="flex flex-row items-stretch gap-4">
        <TelemetryDisplaySkeleton />
        <MaintenanceSidebarSkeleton />
      </div>
    </div>
  );
}
