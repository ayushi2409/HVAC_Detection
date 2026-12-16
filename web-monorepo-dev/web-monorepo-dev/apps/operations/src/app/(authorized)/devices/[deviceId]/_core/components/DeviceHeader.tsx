import { TextButton } from "@nclarity/ui";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

import { LiveTerminalButton } from "@/app/(authorized)/devices/[deviceId]/_core/components/live-terminal";
import type { DeviceWithEquipment } from "../../../_core/services/client";
import { DeviceStatusBadge, DeviceStatusMeta } from "./DeviceStatusInfo";
import { DeviceEventsButton } from "./events-modal/device-events-button";
import { RawDataButton } from "./raw-data/raw-data-button";
import { DeviceRemoteActions } from "./remote-actions/DeviceRemoteActions";

export function DeviceHeader({ device }: { device: DeviceWithEquipment }) {
  const displayName = device.deviceId;

  return (
    <div className="-mx-4 -mt-6 border-b border-gray-200 bg-white px-6 pb-5 pt-4 shadow-sm lg:-mx-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/devices" className="shrink-0 no-underline">
          <TextButton
            variant="secondary"
            size="small"
            className="inline-flex items-center gap-1.5 rounded-full"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back
          </TextButton>
        </Link>
        <div className="flex items-center space-x-4">
          <DeviceEventsButton device={device} />
          <LiveTerminalButton
            deviceId={device.deviceId}
            deviceTypeName={device.type?.name ?? ""}
          />
          <RawDataButton deviceId={device.deviceId} />
          <DeviceRemoteActions device={device} />
        </div>
      </div>

      <div className="mt-3 flex min-w-0 flex-wrap items-center gap-2">
        <h1 className="m-0 text-[22px] font-bold leading-7 tracking-tight text-gray-900">
          {displayName}
        </h1>
        <DeviceStatusBadge deviceId={device.deviceId} />
      </div>

      <div className="mt-2 flex items-center gap-3">
        <InfoRow
          label="Building"
          value={device.equipment?.building?.name ?? ""}
        />
        <InfoRow
          label="Corporate"
          value={
            device.equipment?.building?.customer?.corporate?.companyName ?? ""
          }
        />
        <InfoRow label="Model" value={device.type?.name ?? ""} />
        <DeviceStatusMeta deviceId={device.deviceId} />
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <p className="m-0 whitespace-nowrap text-sm tracking-tight text-gray-900">
      <span className="font-light">{label}:</span>{" "}
      <span className="font-semibold">{value}</span>
    </p>
  );
}
