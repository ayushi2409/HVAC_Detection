"use client";

import { Badge, WifiIcon } from "@nclarity/ui";
import { ClockIcon } from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { Fragment } from "react";

import { deviceQueryKeys } from "../../../_core/queries/useGetAllDevices";
import { DeviceService } from "../../../_core/services/client";

function useDeviceStatusPolling(deviceId: string) {
  return useQuery({
    queryKey: deviceQueryKeys.statusPolling(deviceId),
    queryFn: () => DeviceService.getDeviceStatus(deviceId),
    refetchInterval: 30_000,
    refetchIntervalInBackground: true,
  });
}

function formatLastSeen(isoString: string | null | undefined): string {
  if (isoString == null || isoString === "") return "—";

  const dt = DateTime.fromISO(isoString);

  if (!dt.isValid) return "—";

  return dt.toRelative({ base: DateTime.now() }) ?? "—";
}

export function DeviceStatusBadge({ deviceId }: { deviceId: string }) {
  const { data } = useDeviceStatusPolling(deviceId);

  return (
    <Fragment>
      <Badge
        size="md"
        className="inline-flex items-center gap-1.5"
        color={data?.status === "Online" ? "green" : "zinc"}
      >
        {data?.status}
      </Badge>
      <div className="flex items-center gap-1">
        <WifiIcon
          signalStrength={data?.signalStrength ?? -100}
          className="h-5 w-5"
        />
        <span className="text-sm font-semibold tracking-tight text-gray-900">
          {data?.signalStrength ?? "-"} dBm
        </span>
      </div>
    </Fragment>
  );
}

export function DeviceStatusMeta({ deviceId }: { deviceId: string }) {
  const { data } = useDeviceStatusPolling(deviceId);
  const lastSeenText = formatLastSeen(data?.lastRead ?? null);

  return (
    <Fragment>
      <InfoRow label="MAC" value={data?.mac ?? ""} />
      <InfoRow label="Firmware" value={data?.firmwareVersion ?? ""} />
      <div className="ml-auto flex items-center gap-1 opacity-50">
        <ClockIcon aria-hidden className="h-3 w-3 shrink-0" />
        <span className="whitespace-nowrap text-xs text-gray-900">
          Last seen: {lastSeenText}
        </span>
      </div>
    </Fragment>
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
