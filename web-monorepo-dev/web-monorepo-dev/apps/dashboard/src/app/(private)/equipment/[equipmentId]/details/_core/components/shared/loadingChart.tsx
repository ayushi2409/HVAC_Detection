export function LoadingChart() {
  return (
    <div className="my-6 rounded-md border border-solid border-gray-50 bg-white p-6 shadow-md">
      <div className="grid animate-pulse gap-4">
        <div className="flex justify-between">
          <div className="h-8 w-2/12 rounded-md bg-gray-200" />
          <div className="h-8 w-3/12 rounded-md bg-gray-200" />
        </div>
        <div className="h-52 w-full rounded-md bg-gray-200" />
        <div className="h-12 w-full rounded-md bg-gray-200" />
        <div className="container mx-auto grid place-items-center">
          <div className="h-16 w-full rounded-md bg-gray-200" />
        </div>
      </div>
    </div>
  );
}

export function LoadingEquipmentDetailCards() {
  return (
    <div className="xs:grid-cols-1 col-span-12 mb-4 grid w-full animate-pulse grid-cols-12 gap-4">
      <div className="col-span-4 min-h-[18rem] rounded-md bg-gray-200" />
      <div className="col-span-5 min-h-[18rem] rounded-md bg-gray-200" />
      <div className="col-span-3 min-h-[18rem] rounded-md bg-gray-200" />
      <div className="col-span-12 flex items-center justify-end space-x-4">
        <div className="h-16 w-56 rounded-md bg-gray-200" />
        <div className="h-16 w-36 rounded-md bg-gray-200" />
      </div>
    </div>
  );
}
