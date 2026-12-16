"use client";

import { AccountsIcon, BuildingIcon, EquipmentIcon } from "@nclarity/ui";
import {
  BuildingStorefrontIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/solid";
import { DeviceInitialConfig } from "@nclarityai/contracts";

import { useGetDeviceConfigDetail } from "../queries/useGetEquipmentInfo";
import { ItemLoadingSkeleton } from "./itemLoading";

export function ItemDetails({ item }: { item: DeviceInitialConfig }) {
  const deviceDetails = useGetDeviceConfigDetail(item.deviceId, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  if (deviceDetails.isLoading) {
    return <ItemLoadingSkeleton />;
  }

  if (!deviceDetails.data?.equipment) {
    return (
      <p className="my-0 flex items-center text-xs leading-5 text-gray-500">
        <EquipmentIcon className="mr-2 h-4 w-4 fill-gray-500" />
        Unassigned
      </p>
    );
  }

  return (
    <div className="flex items-center space-x-4 text-xs leading-5 text-gray-500">
      <span className="flex items-center">
        <EquipmentIcon className="mr-2 h-6 w-6 scale-[0.8] fill-gray-500" />
        {deviceDetails?.data?.profile?.data?.equipmentInfo?.System?.Name}
      </span>
      <ChevronRightIcon className="h-4 w-4 fill-gray-400" />
      <span className="flex items-center">
        <BuildingIcon className="mr-2 h-4 w-4 fill-gray-500" />
        {deviceDetails?.data?.equipment?.building?.name}
      </span>
      <ChevronRightIcon className="h-4 w-4 fill-gray-400" />
      <span className="flex items-center">
        <BuildingStorefrontIcon className="mr-2 h-4 w-4 fill-gray-500" />
        {deviceDetails.data?.equipment?.building?.customer?.name}
      </span>
      <ChevronRightIcon className="h-4 w-4 fill-gray-400" />
      <span className="flex items-center">
        <AccountsIcon className="mr-2 h-4 w-4 translate-y-1 fill-gray-500" />
        {
          deviceDetails?.data?.equipment?.building?.customer?.corporate
            ?.companyName
        }
      </span>
    </div>
  );
}
