import React from "react";

export function BuildingSelectorSkeleton() {
  return (
    <div className="flex flex-col space-y-6">
      <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
        <h1 className="text-xl font-bold text-gray-900">
          Select a Building to Start Virtual PM
        </h1>
        <div className="h-10 w-full animate-pulse rounded-md border border-gray-200 bg-white/50 sm:w-80" />
      </div>

      <div className="flex flex-col space-y-3">
        {Array.from({ length: 6 }).map((_, i) => {
          const hasButton = i >= 3;

          return (
            <div
              key={i}
              className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white p-3 shadow-sm"
            >
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="h-16 w-16 animate-pulse rounded-xl bg-gray-200" />
                </div>

                <div className="flex flex-col space-y-2">
                  <div className="h-5 w-36 animate-pulse rounded bg-gray-200" />
                  <div className="h-3 w-48 animate-pulse rounded bg-gray-100" />
                </div>
              </div>

              <div className="flex animate-pulse items-center space-x-4 pr-1">
                {hasButton ? (
                  <div className="h-9 w-32 rounded-lg bg-gray-200" />
                ) : (
                  <div className="h-5 w-5 rounded bg-gray-200" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
