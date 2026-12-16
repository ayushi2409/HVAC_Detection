"use client";

import { DeviceType } from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";

import { deviceTypesQueryKeys } from "@/app/(authorized)/devices/types/_core/queryKeys";
import { DeviceTypesService } from "@/app/(authorized)/devices/types/_core/service";

export function DeviceTypesList(props: { initialData: DeviceType[] }) {
  const { initialData } = props;
  const deviceTypesQuery = useQuery({
    queryKey: deviceTypesQueryKeys.listAll,
    queryFn: DeviceTypesService.getDeviceTypes,
    initialData: initialData,
  });

  if (deviceTypesQuery.data?.length === 0 || !deviceTypesQuery.data) {
    return <p>No device types found</p>;
  }

  return (
    <ul className="list-none divide-x-0 divide-y-2 divide-solid divide-gray-100 rounded-md border border-solid border-gray-100 bg-white p-0 shadow-md">
      {deviceTypesQuery.data.map((deviceType) => (
        <ListItem key={deviceType.id} deviceType={deviceType} />
      ))}
    </ul>
  );
}

function ListItem(props: { deviceType: DeviceType }) {
  const { deviceType } = props;

  return (
    <li className="group relative flex justify-between gap-x-6 px-3 py-4 hover:bg-gray-50 sm:px-6">
      <div className="flex flex-col">
        <div className="items-left flex min-w-0 flex-col gap-x-4">
          <h3 className="my-0 text-base font-semibold leading-6 text-gray-900">
            {deviceType.name}
          </h3>
          <p
            className="my-0 text-sm font-normal text-gray-700"
            title="Azure IoT Central Template ID"
          >
            {deviceType.iotCentralTemplateId}
          </p>
        </div>
        {deviceType.description ? (
          <p className="mb-0 mt-2">{deviceType.description}</p>
        ) : null}
      </div>
    </li>
  );
}
