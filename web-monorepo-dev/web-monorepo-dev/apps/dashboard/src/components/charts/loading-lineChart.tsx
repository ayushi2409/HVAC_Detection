export function LoadingLineChart() {
  return (
    <div className="my-4 rounded-2xl bg-white p-4 shadow-md">
      <div className="mb-4 flex items-center justify-between">
        <div className="h-6 w-40 animate-pulse rounded bg-gray-200" />
        <div className="flex gap-2">
          <div className="h-6 w-10 animate-pulse rounded bg-gray-200" />
          <div className="h-6 w-10 animate-pulse rounded bg-gray-200" />
          <div className="h-6 w-14 animate-pulse rounded bg-gray-200" />
        </div>
      </div>
      <div className="relative h-64 w-full rounded bg-gray-100">
        <div className="absolute bottom-0 flex w-full items-end justify-between px-4 pb-2">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="w-2 animate-pulse rounded bg-gray-300"
              style={{
                height: `${80 + Math.random() * 120}px`,
              }}
            />
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="h-2 w-4 animate-pulse rounded bg-gray-300" />
            <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
