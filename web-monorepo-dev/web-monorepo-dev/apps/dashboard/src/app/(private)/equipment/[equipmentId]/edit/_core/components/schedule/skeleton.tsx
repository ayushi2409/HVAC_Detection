export function ScheduleSkeleton() {
  return (
    <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white p-4 text-black/[87%] shadow-md transition-shadow">
      <div className="mb-4 h-6 w-28 rounded bg-gray-200" />

      <div className="mb-4">
        <div className="mb-2 h-4 w-16 rounded bg-gray-200" />
        <div className="flex space-x-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-8 w-8 rounded bg-gray-200" />
          ))}
        </div>
      </div>

      <div className="mb-4">
        <div className="mb-2 h-4 w-12 rounded bg-gray-200" />
        <div className="flex items-center space-x-2">
          <div className="flex w-full max-w-[300px] items-center space-x-1 rounded-full border border-gray-200 px-4 py-2">
            <div className="h-4 w-14 rounded bg-gray-200" />
            <div className="h-4 w-6 rounded bg-gray-200" />
            <span>-</span>
            <div className="h-4 w-14 rounded bg-gray-200" />
            <div className="h-4 w-6 rounded bg-gray-200" />
          </div>
          <div className="h-6 w-6 rounded-full bg-gray-200" />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="h-6 w-6 rounded-full bg-gray-200" />
        <div className="h-8 w-20 rounded bg-gray-200" />
      </div>
    </div>
  );
}
