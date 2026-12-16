export function RepairsSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-4">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex animate-pulse items-center gap-3 rounded-lg border border-gray-200 bg-white p-3"
        >
          <div className="h-6 w-6 rounded bg-gray-200" />
          <div className="flex-1">
            <div className="mb-2 h-3 w-3/5 rounded bg-gray-200" />
            <div className="h-3 w-4/5 rounded bg-gray-100" />
          </div>
          <div className="h-5 w-5 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}
