"use client";

import InformationCircleIcon from "@heroicons/react/24/outline/InformationCircleIcon";

export function SelectCorporationPlaceholder(props: { description: string }) {
  const { description } = props;

  return (
    <div className="rounded-md bg-white p-8 text-center shadow-md">
      <h3 className="mb-2 text-lg font-medium text-gray-900">
        Select a Corporation
      </h3>
      <p className="text-gray-500">{description}</p>
    </div>
  );
}

export function TableLoadingState(props: { label: string }) {
  const { label } = props;

  return (
    <div className="animate-pulse">
      <div className="mt-4 grid place-items-center">
        <div className="h-96 w-full rounded-md bg-gray-200" />
        <p className="mt-4 text-gray-500">{label}</p>
      </div>
    </div>
  );
}

// AG Grid's no-rows overlay. Passed as a component type, so each screen wraps
// it with its own message.
export function TableNoDataState(props: { message: string }) {
  const { message } = props;

  return (
    <div className="grid h-full place-items-center items-center py-6 text-center">
      <div>
        <InformationCircleIcon className="h-14 w-14" />
      </div>
      <p>{message}</p>
    </div>
  );
}

export function TableErrorState(props: { title: string }) {
  const { title } = props;

  return (
    <div className="rounded-md bg-red-50 p-4 shadow-md">
      <h3 className="text-sm font-medium text-red-800">{title}</h3>
      <p className="mt-1 text-sm text-red-700">
        There was an error loading the data. Please try selecting a different
        corporation or refreshing the page.
      </p>
    </div>
  );
}
