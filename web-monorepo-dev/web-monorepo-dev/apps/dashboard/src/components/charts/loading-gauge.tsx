export function LoadingGauge() {
  return (
    <div className="grid w-full animate-pulse place-items-center gap-2 bg-white p-6">
      <div className="mb-4 h-32 w-36 bg-gray-100" />
      <div className="flex w-full justify-center">
        <div className="h-4 w-3/5 bg-gray-100" />
      </div>
      <div className="mt-4 w-full space-x-0 space-y-2">
        <div className="grid w-full grid-cols-2 gap-1">
          <div className="h-4 w-full bg-gray-100" />
          <div className="h-4 w-3/4 place-self-end bg-gray-100" />
        </div>
        <div className="grid w-full grid-cols-2 gap-1">
          <div className="h-4 w-full bg-gray-100" />
          <div className="h-4 w-3/4 place-self-end bg-gray-100" />
        </div>
      </div>
    </div>
  );
}
