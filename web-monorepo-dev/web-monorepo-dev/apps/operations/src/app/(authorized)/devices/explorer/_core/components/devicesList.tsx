"use client";

import { useQuery } from "@tanstack/react-query";
import clsx from "classnames";

import EquipmentService from "@/app/(authorized)/devices/_core/services/client";
import { equipmentExplorerQueryKeys } from "@/app/(authorized)/devices/explorer/_core/queryKeys";

export function DevicesList() {
  const devicesQuery = useQuery({
    queryKey: equipmentExplorerQueryKeys.listAll,
    queryFn: () => EquipmentService.getAllEquipment(),
  });

  const devices = devicesQuery.data;

  if (!devices) {
    return null;
  }

  return (
    <ul className="-mx-4 -mb-4 flex max-h-[300px] flex-1 list-none flex-col space-y-1 overflow-y-auto overflow-x-hidden p-0">
      {devices.equipment.map((device) => (
        <li key={device.id}>
          <button
            type="button"
            className={clsx(
              "hover:text-brand-600 bg-transparent text-black/80 hover:bg-gray-50",
              "group flex w-full items-center justify-start gap-x-3 rounded-md border-none px-4 py-2 text-sm",
              "active:outline-brand-500 focus:outline-brand-500 font-semibold leading-6 no-underline hover:cursor-pointer",
            )}
          >
            <div className="flex flex-col items-start justify-start">
              <p className="m-0 leading-4">{device.pulseId}</p>
              <div className="flex items-center gap-x-2">
                <p className="m-0 max-w-24 truncate text-left font-light leading-4">
                  {device.building.name}
                </p>
                <span>{">"}</span>
                <p className="m-0 max-w-32 truncate text-left font-light leading-4">
                  {device.building.customer.corporate.companyName}
                </p>
              </div>
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
