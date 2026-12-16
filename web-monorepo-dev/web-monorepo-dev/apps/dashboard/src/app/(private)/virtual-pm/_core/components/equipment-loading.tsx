export function EquipmentMetadataLoading() {
  return (
    <div className="rounded-md border border-solid border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between">
        <div className="w-full">
          <div className="mb-4 flex justify-between border border-x-0 border-t-0 border-solid border-gray-200 pb-4">
            <div className="h-7 w-48 animate-pulse rounded bg-gray-200" />
          </div>

          <div className="flex w-full justify-between">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-4">
              <dt className="text-gray-600">Brand:</dt>
              <dd className="h-5 w-16 animate-pulse rounded bg-gray-200" />

              <dt className="text-gray-600">Model:</dt>
              <dd className="h-5 w-20 animate-pulse rounded bg-gray-200" />

              <dt className="text-gray-600">Tons:</dt>
              <dd className="h-5 w-12 animate-pulse rounded bg-gray-200" />

              <dt className="text-gray-600">Refrigerant:</dt>
              <dd className="h-5 w-16 animate-pulse rounded bg-gray-200" />

              <dt className="text-gray-600">Age:</dt>
              <dd className="h-5 w-14 animate-pulse rounded bg-gray-200" />

              <dt className="text-gray-600">Metering Dev:</dt>
              <dd className="w-18 h-5 animate-pulse rounded bg-gray-200" />

              <dt className="text-gray-600">System Type:</dt>
              <dd className="h-5 w-20 animate-pulse rounded bg-gray-200" />

              <dt className="text-gray-600">Capacity:</dt>
              <dd className="h-5 w-24 animate-pulse rounded bg-gray-200" />
            </dl>
            <div className="flex items-center justify-between">
              <div className="h-[50px] w-[80px] animate-pulse rounded bg-gray-200" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
