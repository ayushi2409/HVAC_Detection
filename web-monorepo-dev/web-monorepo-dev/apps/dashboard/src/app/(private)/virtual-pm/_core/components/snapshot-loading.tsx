export function SnapShotDisplayLoading() {
  return (
    <div className="overflow-hidden rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-row items-center justify-between gap-6">
        <h3 className="m-0 text-lg font-bold text-gray-900">
          Peak Load Snapshot
        </h3>
        <div className="flex items-center gap-4">
          <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
          <div className="h-8 w-40 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        {/* Left column (Selection Criteria skeleton) */}
        <div className="flex w-full flex-col gap-6 md:w-[320px]">
          <div className="h-64 w-full animate-pulse rounded-xl border border-solid border-gray-100 bg-gray-50" />
          <div className="h-40 w-full animate-pulse rounded-xl border border-solid border-gray-100 bg-gray-50" />
        </div>

        {/* Right column (Accordions skeleton) */}
        <div className="flex flex-1 flex-col gap-4">
          <div className="h-20 w-full animate-pulse rounded-xl border border-solid border-gray-200 bg-gray-50" />
          <div className="h-20 w-full animate-pulse rounded-xl border border-solid border-gray-200 bg-gray-50" />
          <div className="h-20 w-full animate-pulse rounded-xl border border-solid border-gray-200 bg-gray-50" />
        </div>
      </div>
    </div>
  );
}
