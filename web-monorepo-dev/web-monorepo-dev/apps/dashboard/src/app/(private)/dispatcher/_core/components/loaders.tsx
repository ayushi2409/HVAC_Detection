export function LoadingDispatcherCards() {
  return (
    <div className="xs:grid-cols-1 grid animate-pulse">
      <div className="col-span-12 min-h-[24rem] rounded-md bg-gray-200" />
    </div>
  );
}

export function LoadingDispatcherMap() {
  return (
    <div className="xs:grid-cols-1 mb-4 grid w-full animate-pulse grid-cols-12 gap-4">
      <div className="col-span-12 -mb-2 flex justify-end">
        <div className="flex h-10 gap-2">
          <div className="h-10 w-20 rounded-md bg-gray-200" />
          <div className="h-10 w-20 rounded-md bg-gray-200" />
        </div>
      </div>
      <div className="col-span-12 min-h-[24rem] rounded-md bg-gray-200" />
    </div>
  );
}
