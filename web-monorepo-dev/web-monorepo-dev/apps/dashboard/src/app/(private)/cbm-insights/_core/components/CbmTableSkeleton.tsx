export function CBMTableSkeleton() {
  return (
    <div className="mt-8 w-full rounded-md border border-gray-200">
      <div className="w-full bg-gray-100 px-4 py-2">
        <div className="flex">
          <div className="h-5 w-10 rounded bg-gray-300" />
          <div className="ml-4 h-5 w-32 rounded bg-gray-300" />
          <div className="ml-auto h-5 w-32 rounded bg-gray-300" />
          <div className="ml-6 h-5 w-32 rounded bg-gray-300" />
          <div className="ml-6 h-5 w-20 rounded bg-gray-300" />
          <div className="ml-6 h-5 w-5 rounded bg-gray-300" />
        </div>
      </div>

      {[...Array(3)].map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse items-center border-b border-gray-200 px-4 py-3"
        >
          <div className="h-5 w-10 rounded bg-gray-200" />
          <div className="ml-4 h-5 flex-1 rounded bg-gray-200" />
          <div className="ml-auto h-5 w-32 rounded bg-gray-200" />
          <div className="ml-6 h-5 w-32 rounded bg-gray-200" />
          <div className="ml-6 h-5 w-20 rounded bg-gray-200" />
          <div className="ml-6 h-5 w-5 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}
