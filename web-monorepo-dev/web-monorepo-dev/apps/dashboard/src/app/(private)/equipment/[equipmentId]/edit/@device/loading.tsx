export default function LoadingEquipmentEditDevicePage() {
  return (
    <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white text-black/[87%] shadow-md transition-shadow">
      <div className="flex items-center p-4">
        <h2 className="text-brand-500 m-0 text-2xl font-normal leading-5">
          Assigned Device
        </h2>
      </div>
      <div className="p-4 last:pb-6">
        <div className="h-16 w-full animate-pulse rounded-md bg-gray-200" />
      </div>
    </div>
  );
}
