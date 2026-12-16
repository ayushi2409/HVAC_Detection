import { PlusIcon } from "@heroicons/react/24/solid";

export function EmptyListDevices() {
  return (
    <div className="mt-12 grid w-full place-content-center place-items-center">
      <PlusIcon className="h-20 w-20 text-gray-300" />
      <h2 className="text-2xl font-bold text-gray-800">No devices found</h2>
      <p className="my-2">
        There are no devices to display. Add a device to get started.
      </p>
    </div>
  );
}
