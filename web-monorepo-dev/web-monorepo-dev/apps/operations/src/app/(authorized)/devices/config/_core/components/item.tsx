"use client";

import { Avatar, AvatarFallback, PulsesIcon } from "@nclarity/ui";
import { DeviceInitialConfig } from "@nclarityai/contracts";
import Link from "next/link";

import { ItemDetails } from "./itemDetails";

export function DeviceConfigItem(props: { item: DeviceInitialConfig }) {
  const { item } = props;

  return (
    <li className="relative flex justify-between gap-x-6 px-4 py-5 hover:bg-gray-50 sm:px-6">
      <div className="flex min-w-0 items-center gap-x-4">
        <Avatar>
          <AvatarFallback>
            <PulsesIcon className="h-6 w-6 translate-x-0.5 translate-y-0.5 fill-gray-500" />
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-auto">
          <Link
            className="text-gray-900 no-underline"
            href={`/devices/config/${item.id}`}
          >
            <span className="absolute inset-x-0 -top-px bottom-0" />
            <h3 className="my-0 text-sm font-semibold leading-6 text-gray-900">
              {item.deviceId}
            </h3>
          </Link>
          <ItemDetails item={item} />
        </div>
      </div>
    </li>
  );
}
