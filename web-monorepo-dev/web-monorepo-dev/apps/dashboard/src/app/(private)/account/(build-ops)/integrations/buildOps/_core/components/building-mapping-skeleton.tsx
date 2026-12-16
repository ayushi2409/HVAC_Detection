import { cn } from "@nclarity/ui/utils";

type BuildingMappingSkeletonProps = {
  buildingId?: string;
};

export function BuildingMappingSkeleton({
  buildingId,
}: BuildingMappingSkeletonProps) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading building mapping"
      className={cn(
        "mx-auto flex h-[calc(100vh-100px)] flex-col justify-between gap-4 rounded-lg bg-white px-6 py-6 shadow-sm",
        buildingId === undefined && "mt-4 w-full max-w-3xl",
      )}
    >
      <div className="flex flex-col gap-6">
        {buildingId !== undefined ? (
          <div className="mb-1 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 animate-pulse rounded bg-gray-200" />
              <div className="h-4 w-40 animate-pulse rounded bg-gray-200" />
            </div>
            <div className="h-9 w-32 animate-pulse rounded bg-gray-200" />
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
            <div className="h-10 animate-pulse rounded bg-gray-100" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-3 w-40 animate-pulse rounded bg-gray-200" />
            <div className="h-10 animate-pulse rounded bg-gray-100" />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="h-4 w-48 animate-pulse rounded bg-gray-200" />
          <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
        </div>

        <div className="rounded-lg border border-solid border-gray-200">
          <div className="grid grid-cols-2 gap-4 border-x-0 border-b border-t-0 border-solid border-gray-200 bg-gray-50 px-4 py-3">
            <div className="h-3 w-32 animate-pulse rounded bg-gray-200" />
            <div className="h-3 w-36 animate-pulse rounded bg-gray-200" />
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="grid grid-cols-2 items-center gap-4 border-x-0 border-b border-t-0 border-solid border-gray-100 px-4 py-3 last:border-0"
            >
              <div className="flex flex-col gap-2">
                <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-56 animate-pulse rounded bg-gray-100" />
              </div>
              <div className="h-10 animate-pulse rounded bg-gray-100" />
            </div>
          ))}
        </div>
      </div>

      {buildingId === undefined ? (
        <div
          style={{ borderTop: "1px solid #d6d6d6" }}
          className="flex items-center justify-between pt-4"
        >
          <div className="h-4 w-20 animate-pulse rounded bg-gray-100" />
          <div className="flex items-center gap-3">
            <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
            <div className="h-9 w-32 animate-pulse rounded bg-gray-200" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
