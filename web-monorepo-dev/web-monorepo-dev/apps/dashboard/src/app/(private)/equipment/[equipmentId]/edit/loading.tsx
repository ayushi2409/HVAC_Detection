export default function LoadingEquipmentEditPage() {
  return (
    <div className="grid gap-8">
      <div className="grid min-h-svh w-full animate-pulse gap-4 sm:grid-cols-1 md:grid-cols-2">
        <div className="min-h-full rounded-md bg-gray-200" />
        <div className="grid grid-rows-6 gap-4">
          <div className="row-span-3 rounded-md bg-gray-200" />
          <div className="row-span-1 rounded-md bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
