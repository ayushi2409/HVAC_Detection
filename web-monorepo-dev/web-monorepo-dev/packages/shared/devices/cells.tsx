"use client";

import { Badge, CellContext, Tooltip, WifiIcon } from "@nclarity/ui";
import { DeviceStatus, EquipmentStatusRecord } from "@nclarityai/contracts";
import { ICellRendererParams } from "ag-grid-community";
import { DateTime } from "luxon";

import { useGetDeviceStatusQuery } from "../devices/query";
import { makeHumanReadableString } from "../helpers/humanReadableString";
import { DeviceStatusBadge, FirmwareVersion } from "./components";
import { DeviceResponseData } from "./service";

export const stateColorMap: Record<DeviceStatus, "red" | "green" | "zinc"> = {
  Online: "green",
  Offline: "red",
  AwaitingInstallation: "zinc",
} as const;

export const conditionColorMap: Record<
  EquipmentStatusRecord["condition"],
  "red" | "green" | "blue" | "orange" | "yellow" | "reviewed" | "zinc"
> = {
  MissingProfile: "zinc",
  Stable: "green",
  General: "yellow",
  Moderate: "orange",
  Critical: "red",
  Reviewed: "reviewed",
} as const;

function ConditionCell<T>(props: CellContext<T, string | null>) {
  const { cell } = props;
  const value = cell.getValue();

  if (!value) {
    return null;
  }

  return (
    <Badge color={conditionColorMap[value as keyof typeof conditionColorMap]}>
      {makeHumanReadableString(value)}
    </Badge>
  );
}

function AgConditionCell<TData>(
  props: ICellRendererParams<TData, string>,
): JSX.Element | null {
  const value = props?.value;

  if (!value) return null;

  return (
    <Badge color={conditionColorMap[value as keyof typeof conditionColorMap]}>
      {makeHumanReadableString(value)}
    </Badge>
  );
}

function StatusCell<T extends { deviceId: string }>(
  props: CellContext<T, unknown>,
) {
  const { cell } = props;

  return (
    <div className="inline-block">
      <DeviceStatusBadge deviceId={cell.row.original.deviceId} />
    </div>
  );
}

function AgStatusCell(
  props: ICellRendererParams<DeviceResponseData, string>,
): JSX.Element | null {
  const { data } = props;

  return (
    <div className="inline-block">
      <DeviceStatusBadge deviceId={data?.deviceId as string} />
    </div>
  );
}

function LastReportCell<T extends { deviceId: string }>(
  props: CellContext<T, unknown>,
) {
  const { cell } = props;
  const statusQuery = useGetDeviceStatusQuery(cell.row.original.deviceId);

  if (statusQuery.isLoading) {
    return (
      <div className="animate-pulse p-2">
        <div className="h-6 w-16 rounded-md bg-gray-200" />
      </div>
    );
  }

  if (statusQuery.isSuccess && statusQuery.data?.lastRead) {
    return (
      <span>
        {DateTime.fromISO(statusQuery.data?.lastRead.toString()).toRelative({
          style: "long",
        })}
      </span>
    );
  }

  return null;
}

function AgLastReportCell(
  props: ICellRendererParams<DeviceResponseData, string>,
): JSX.Element | null {
  const { data } = props;
  const statusQuery = useGetDeviceStatusQuery(data?.deviceId as string);

  if (statusQuery.isLoading) {
    return (
      <div className="animate-pulse p-2">
        <div className="h-6 w-16 rounded-md bg-gray-200" />
      </div>
    );
  }

  if (statusQuery.isSuccess && statusQuery.data?.lastRead) {
    return (
      <span>
        {DateTime.fromISO(statusQuery.data?.lastRead.toString()).toRelative({
          style: "long",
        })}
      </span>
    );
  }

  return null;
}

function FirmwareVersionCell<T extends { deviceId: string }>(
  props: CellContext<T, unknown>,
) {
  const { cell } = props;

  return <FirmwareVersion deviceId={cell.row.original.deviceId} />;
}

function AgFirmwareVersionCell(
  props: ICellRendererParams<DeviceResponseData, string>,
): JSX.Element | null {
  const { data } = props;

  return <FirmwareVersion deviceId={data?.deviceId as string} />;
}

function LocalIpCell<T extends { deviceId: string }>(
  props: CellContext<T, unknown>,
) {
  const { cell } = props;
  const statusQuery = useGetDeviceStatusQuery(cell.row.original.deviceId);

  if (statusQuery.isLoading) {
    return (
      <div className="animate-pulse p-2">
        <div className="h-6 w-16 rounded-md bg-gray-200" />
      </div>
    );
  }

  if (statusQuery.isSuccess && statusQuery.data?.localIp) {
    return <span>{statusQuery.data?.localIp}</span>;
  }

  return null;
}

function AgLocalIpCell(
  props: ICellRendererParams<DeviceResponseData, string>,
): JSX.Element | null {
  const { data } = props;
  const statusQuery = useGetDeviceStatusQuery(data?.deviceId as string);

  if (statusQuery.isLoading) {
    return (
      <div className="animate-pulse p-2">
        <div className="h-6 w-16 rounded-md bg-gray-200" />
      </div>
    );
  }

  if (statusQuery.isSuccess && statusQuery.data?.localIp) {
    return <span>{statusQuery.data?.localIp}</span>;
  }

  return null;
}

function SignalStrengthCell<T extends { deviceId: string }>(
  props: CellContext<T, unknown>,
) {
  const { cell } = props;
  const statusQuery = useGetDeviceStatusQuery(cell.row.original.deviceId);

  if (statusQuery.isLoading) {
    return (
      <div className="animate-pulse p-2">
        <div className="h-6 w-16 rounded-md bg-gray-200" />
      </div>
    );
  }

  const value = statusQuery.data?.signalStrength;

  if (!value) {
    return (
      <Tooltip title="No signal">
        <WifiIcon signalStrength={-999} className="h-6 w-6" />
      </Tooltip>
    );
  }

  return (
    <Tooltip title={`${value} dBm`}>
      <WifiIcon signalStrength={value ?? -999} className="h-6 w-6" />
    </Tooltip>
  );
}

function AgSignalStrengthCell(
  props: ICellRendererParams<DeviceResponseData, string>,
): JSX.Element | null {
  const { data } = props;
  const statusQuery = useGetDeviceStatusQuery(data?.deviceId as string);

  if (statusQuery.isLoading) {
    return (
      <div className="animate-pulse p-2">
        <div className="h-6 w-16 rounded-md bg-gray-200" />
      </div>
    );
  }

  const value = statusQuery.data?.signalStrength;

  if (!value) {
    return (
      <div className="inline-block">
        <Tooltip title="No signal">
          <div>
            <WifiIcon signalStrength={-999} className="h-6 w-6" />
          </div>
        </Tooltip>
      </div>
    );
  }

  return (
    <div className="inline-block">
      <Tooltip title={`${value} dBm`}>
        <div>
          <WifiIcon signalStrength={value ?? -999} className="h-6 w-6" />
        </div>
      </Tooltip>
    </div>
  );
}

function formatMacAddress(mac: string | null | undefined): string {
  if (mac == null || mac.trim() === "") {
    return "-";
  }

  return mac.trim().replace(/-/g, ":").toUpperCase();
}

function AgMacCell(
  props: ICellRendererParams<DeviceResponseData, string>,
): JSX.Element | null {
  const { data } = props;
  const statusQuery = useGetDeviceStatusQuery(data?.deviceId as string);

  if (statusQuery.isLoading) {
    return (
      <div className="animate-pulse p-2">
        <div className="h-6 w-16 rounded-md bg-gray-200" />
      </div>
    );
  }

  return <span>{formatMacAddress(statusQuery.data?.mac)}</span>;
}

export const DevicesTableCells = {
  LocalIp: LocalIpCell,
  FirmwareVersion: FirmwareVersionCell,
  Status: StatusCell,
  Condition: ConditionCell,
  LastReport: LastReportCell,
  SignalStrength: SignalStrengthCell,
  AgStatus: AgStatusCell,
  AgCondition: AgConditionCell,
  AgFirmwareVersion: AgFirmwareVersionCell,
  AgLocalIp: AgLocalIpCell,
  AgLastReport: AgLastReportCell,
  AgSignalStrength: AgSignalStrengthCell,
  AgMac: AgMacCell,
};
