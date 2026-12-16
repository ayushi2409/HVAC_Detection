export default function ExportListSkeleton() {
  return (
    <div className="mt-2 space-y-4 rounded-lg border border-gray-200 bg-white p-4">
      <div className="w-2/5 animate-pulse rounded-lg border border-gray-200 bg-gray-50 p-4">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="h-5 w-32 rounded bg-gray-200" />
          <div className="h-8 w-20 rounded bg-gray-200" />
        </div>

        {/* List Skeleton */}
        <dl className="gap-4">
          {[...Array(4)].map((_, idx) => (
            <div
              key={idx}
              className="mb-1 flex justify-between border-b border-gray-200 pb-2"
            >
              {/* Left: Checkbox + Name */}
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded border border-gray-300 bg-gray-200" />
                <div className="h-4 w-28 rounded bg-gray-200" />
              </div>

              {/* Right: Timestamp + Interval */}
              <div className="flex flex-shrink-0 items-center gap-4 text-right">
                <div className="h-4 w-20 rounded bg-gray-200" />
                <div className="h-4 w-16 rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
