"use client";

import { Badge } from "@nclarity/ui";
import { ICellRendererParams } from "ag-grid-community";

import {
  DeviceIdListProps,
  DeviceStatus,
  FailedDevicesTableProps,
  StatusCardProps,
  TrainingLogsSummary,
} from "../trainingLogs.api";

function StatusCard({
  label,
  count,
  labelClassName,
  children,
}: StatusCardProps) {
  return (
    <li className="rounded-md border border-solid border-gray-200 bg-white px-4 py-3">
      <p className={`m-0 text-xs font-semibold ${labelClassName}`}>
        {label} ({count})
      </p>
      {children}
    </li>
  );
}

function DeviceIdList({ deviceIds }: DeviceIdListProps) {
  if (deviceIds.length === 0) {
    return <p className="m-0 mt-1 text-sm text-black/80">—</p>;
  }

  return (
    <p className="m-0 mt-1 whitespace-normal break-words text-sm text-black/80">
      {deviceIds.join(", ")}
    </p>
  );
}

function FailedDevicesTable({ devices }: FailedDevicesTableProps) {
  const deviceStatusColors: Record<DeviceStatus, "green" | "red" | "zinc"> = {
    Online: "green",
    Offline: "red",
    AwaitingInstallation: "zinc",
  };

  if (devices.length === 0) {
    return <p className="m-0 mt-1 text-sm text-black/80">—</p>;
  }

  return (
    <table className="mt-2 w-full border-collapse text-sm">
      <thead>
        <tr>
          <th className="border-0 border-b border-solid border-gray-200 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
            Device ID
          </th>
          <th className="border-0 border-b border-solid border-gray-200 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
            Reason
          </th>
          <th className="border-0 border-b border-solid border-gray-200 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
            Status
          </th>
        </tr>
      </thead>
      <tbody>
        {devices.map(({ deviceId, failureReason, status }) => {
          const spacedReason = failureReason?.replace(/_/g, " ") ?? "";
          const reasonLabel = spacedReason
            ? spacedReason.charAt(0).toUpperCase() + spacedReason.slice(1)
            : "—";

          return (
            <tr key={deviceId}>
              <td className="border-0 border-b border-solid border-gray-100 px-3 py-2 text-gray-700">
                {deviceId}
              </td>
              <td className="whitespace-normal break-words border-0 border-b border-solid border-gray-100 px-3 py-2 text-gray-700">
                {reasonLabel}
              </td>
              <td className="border-0 border-b border-solid border-gray-100 px-3 py-2 text-gray-700">
                {status ? (
                  <Badge color={deviceStatusColors[status]}>{status}</Badge>
                ) : (
                  "—"
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function TrainingStatusDetail({
  data,
}: ICellRendererParams<TrainingLogsSummary>) {
  if (!data) {
    return null;
  }

  return (
    <div className="h-full w-full overflow-y-auto p-4">
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        <StatusCard
          label="Success"
          count={data.trainedCount}
          labelClassName="text-green-700"
        >
          <DeviceIdList deviceIds={data.trainedDeviceIds} />
        </StatusCard>
        <StatusCard
          label="Unattempted"
          count={data.unattemptedCount}
          labelClassName="text-gray-700"
        >
          <DeviceIdList deviceIds={data.unattemptedDeviceIds} />
        </StatusCard>
        <StatusCard
          label="Failed"
          count={data.notTrainedCount}
          labelClassName="text-red-700"
        >
          <FailedDevicesTable devices={data.notTrainedDevices} />
        </StatusCard>
      </ul>
    </div>
  );
}
