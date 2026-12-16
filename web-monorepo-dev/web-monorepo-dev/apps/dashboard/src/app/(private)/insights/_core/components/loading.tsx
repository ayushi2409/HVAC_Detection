export function LoadingInsight() {
  return (
    <div className="grid animate-pulse gap-2">
      <div className="mb-4 flex justify-between">
        <div className="h-12 w-72 rounded-md bg-gray-200" />
        <div className="h-12 w-60 rounded-md bg-gray-200" />
      </div>
      <div className="space-y-12 rounded-lg bg-white p-4 pt-8 shadow-md">
        <div className="space-y-4">
          <div className="h-6 w-4/12 rounded-md bg-gray-200" />
          <div className="h-6 w-7/12 rounded-md bg-gray-200" />
          <div className="h-6 w-6/12 rounded-md bg-gray-200" />
          <div className="h-6 w-3/12 rounded-md bg-gray-200" />
        </div>
        <hr className="-mx-4 my-8 border-0 border-t border-solid border-gray-200" />
        <div className="space-y-4">
          <div className="h-8 w-3/12 rounded-md bg-gray-200" />
          <div className="h-6 w-4/12 rounded-md bg-gray-200" />
          <hr className="my-8 border-0 border-t border-solid border-gray-200" />
          <div className="h-6 w-4/12 rounded-md bg-gray-200" />
          <div className="h-6 w-7/12 rounded-md bg-gray-200" />
          <div className="h-6 w-6/12 rounded-md bg-gray-200" />
          <div className="h-6 w-3/12 rounded-md bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
