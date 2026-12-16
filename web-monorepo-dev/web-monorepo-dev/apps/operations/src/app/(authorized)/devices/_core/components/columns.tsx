"use client";

import { Badge, IconButton, Tooltip, UiLink, WifiIcon } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { PencilIcon } from "@heroicons/react/24/outline";
import { EllipsisVerticalIcon } from "@heroicons/react/24/solid";
import { type Device } from "@nclarityai/contracts";
import {
  ColDef,
  GetQuickFilterTextParams,
  ICellRendererParams,
  ValueGetterParams,
} from "ag-grid-community";
import Link from "next/link";

import { markDeviceToDelete } from "../store/pulsesDelete";
import { selectDeviceForTypeEdit } from "./editDeviceTypeModal";
import { selectDevice } from "./informationModal";

const statusColorMap: Record<string, "green" | "red" | "zinc"> = {
  Online: "green",
  Offline: "red",
};

function StatusCell({
  data,
}: ICellRendererParams<DeviceTableData, unknown>): JSX.Element | null {
  const status = data?.deviceStatus;

  if (!status) return null;

  return (
    <div className="inline-block">
      <Badge color={statusColorMap[status] ?? "zinc"}>{status}</Badge>
    </div>
  );
}

function MacCell({
  data,
}: ICellRendererParams<DeviceTableData, unknown>): JSX.Element | null {
  const mac = data?.mac;

  if (!mac || mac.trim() === "") return <span>-</span>;

  return <span>{mac.trim().replace(/-/g, ":").toUpperCase()}</span>;
}

function DeviceTypeCell({
  data,
}: ICellRendererParams<DeviceTableData, unknown>): JSX.Element | null {
  if (!data) return null;

  return (
    <div className="group flex h-full w-full items-center justify-between">
      <span>{data.deviceType}</span>
      <IconButton
        variant="outlined"
        className="border-0 bg-transparent opacity-0 shadow-none transition-opacity duration-150 group-hover:opacity-100"
        onClick={() => selectDeviceForTypeEdit(data)}
      >
        <PencilIcon className="h-4 w-4" />
      </IconButton>
    </div>
  );
}

function FirmwareCell({
  data,
}: ICellRendererParams<DeviceTableData, unknown>): JSX.Element | null {
  const fw = data?.firmwareVersion;

  if (!fw) return null;

  return <span>{fw}</span>;
}

function SignalStrengthCell({
  data,
}: ICellRendererParams<DeviceTableData, unknown>): JSX.Element | null {
  const value = data?.signalStrength;

  if (value == null) {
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
          <WifiIcon signalStrength={value} className="h-6 w-6" />
        </div>
      </Tooltip>
    </div>
  );
}

export type DeviceTableData = {
  id: string;
  deviceId: string;
  deviceType: string;
  typeId: string;
  state: string;
  companyName: string;
  corporateId: number | null;
  equipmentId?: string;

  building?: string | null;
  attachedDevices?: Device[];
  gatewayId: string;
  isGateway: boolean;

  deviceStatus?: string | null;
  mac?: string | null;
  firmwareVersion?: string | null;
  signalStrength?: number | null;
  lastRead?: string | null;
};

export const agColumnDefsServerSide: ColDef[] = [
  {
    field: "deviceId",
    headerName: "Pulse #",
    cellRenderer: ({ data }: ICellRendererParams<DeviceTableData, unknown>) => (
      <Link
        // @ts-expect-error - fix types for button
        as={UiLink}
        className="text-brand-500"
        href={`/devices/${data?.deviceId}`}
      >
        {data?.deviceId}
      </Link>
    ),
    pinned: "left",
    lockPinned: true,
    lockPosition: true,
    lockVisible: true,
    sortable: true,
    filter: "agTextColumnFilter",
  },
  {
    field: "state",
    headerName: "State",
    sortable: true,
    filter: "agTextColumnFilter",
  },
  {
    field: "deviceType",
    headerName: "Device Type",
    sortable: true,
    filter: "agTextColumnFilter",
    cellRenderer: DeviceTypeCell,
  },
  {
    field: "attachedDevices",
    headerName: "Attached Devices",
    valueGetter: (params: ValueGetterParams<DeviceTableData, unknown>) => {
      const value = params.data?.attachedDevices;

      if (!value || value.length === 0) {
        return "-";
      }

      return value.length ? `${value.length}` : null;
    },
    sortable: false,
    filter: false,
  },
  {
    field: "building",
    headerName: "Building",
    valueGetter: (params: ValueGetterParams<DeviceTableData, unknown>) => {
      const name = params.data?.building;

      if (!name) {
        return "-";
      }

      return name;
    },
    sortable: true,
    filter: "agTextColumnFilter",
    enableRowGroup: true,
  },
  {
    field: "companyName",
    headerName: "Company Name",
    sortable: true,
    filter: "agTextColumnFilter",
  },
  {
    field: "gatewayId",
    headerName: "Gateway id",
    cellRenderer: (props: ICellRendererParams<DeviceTableData, unknown>) => {
      if (!props.data?.gatewayId) {
        return "-";
      }

      return props.data?.gatewayId;
    },
    sortable: false,
    filter: false,
  },

  {
    colId: "status",
    headerName: "Status",
    cellRenderer: StatusCell,
    filter: "agTextColumnFilter",
    sortable: false,
  },
  {
    colId: "mac",
    headerName: "MAC Address",
    sortable: false,
    filter: "agTextColumnFilter",
    cellRenderer: MacCell,
  },
  {
    colId: "firmwareVersion",
    headerName: "Firmware Version",
    cellRenderer: FirmwareCell,
    sortable: false,
    filter: "agTextColumnFilter",
  },
  {
    colId: "signalStrength",
    headerName: "Signal Strength",
    cellRenderer: SignalStrengthCell,
    sortable: false,
    filter: "agNumberColumnFilter",
  },
  {
    filter: false,
    sortable: false,
    enableRowGroup: false,
    enableValue: false,
    resizable: false,
    suppressHeaderMenuButton: true,
    colId: "actions",
    cellRenderer: (props: ICellRendererParams<DeviceTableData, unknown>) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton variant="outlined">
            <EllipsisVerticalIcon className="h-6 w-6" />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>
            <Link
              href={`/devices/${props.data?.deviceId}`}
              className="w-full text-black no-underline"
            >
              View details
            </Link>
          </DropdownMenuItem>
          {props.data?.deviceType === "AAON" ||
          props.data?.deviceType === "BACnet Edge Controller" ? (
            <DropdownMenuItem onClick={() => selectDevice(props.data!)}>
              Information
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem onClick={() => markDeviceToDelete(props.data!)}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

export const agColumnDefs: ColDef[] = [
  {
    field: "deviceId",
    headerName: "Pulse #",
    cellRenderer: ({ data }: ICellRendererParams<DeviceTableData, unknown>) => (
      <Link
        // @ts-expect-error - fix types for button
        as={UiLink}
        className="text-brand-500"
        href={`/devices/${data?.deviceId}`}
      >
        {data?.deviceId}
      </Link>
    ),
    pinned: "left",
    lockPinned: true,
    lockPosition: true,
    lockVisible: true,
    getQuickFilterText: (
      params: GetQuickFilterTextParams<DeviceTableData, unknown>,
    ) => params.data?.deviceId ?? "",
  },
  {
    field: "state",
    headerName: "State",
    getQuickFilterText: () => "",
  },
  {
    colId: "status",
    headerName: "Status",
    cellRenderer: StatusCell,
    filter: false,
    sortable: false,
    getQuickFilterText: () => "",
  },
  {
    field: "deviceType",
    headerName: "Device Type",
    getQuickFilterText: () => "",
    cellRenderer: DeviceTypeCell,
  },
  {
    field: "attachedDevices",
    headerName: "Attached Devices",
    valueGetter: (params: ValueGetterParams<DeviceTableData, unknown>) => {
      const value = params.data?.attachedDevices;

      if (!value || value.length === 0) {
        return "-";
      }

      return value.length ? `${value.length}` : null;
    },
    getQuickFilterText: () => "",
  },
  {
    field: "building",
    headerName: "Building",
    valueGetter: (params: ValueGetterParams<DeviceTableData, unknown>) => {
      const name = params.data?.building;

      if (!name) {
        return "-";
      }

      return name;
    },
    sortable: true,
    filter: true,
    enableRowGroup: true,
    getQuickFilterText: (
      params: GetQuickFilterTextParams<DeviceTableData, unknown>,
    ) => params.data?.building ?? "",
  },
  {
    field: "companyName",
    headerName: "Company Name",
    getQuickFilterText: () => "",
  },
  {
    field: "gatewayId",
    headerName: "Gateway id",
    cellRenderer: (props: ICellRendererParams<DeviceTableData, unknown>) => {
      if (!props.data?.gatewayId) {
        return "-";
      }

      return props.data?.gatewayId;
    },
    getQuickFilterText: () => "",
  },
  {
    colId: "mac",
    headerName: "MAC Address",
    sortable: false,
    filter: false,
    enableRowGroup: false,
    suppressColumnsToolPanel: true,
    cellRenderer: MacCell,
    getQuickFilterText: () => "",
  },
  {
    colId: "firmwareVersion",
    headerName: "Firmware Version",
    cellRenderer: FirmwareCell,
    sortable: false,
    filter: false,
    suppressColumnsToolPanel: true,
    getQuickFilterText: () => "",
  },
  {
    colId: "signalStrength",
    headerName: "Signal Strength",
    cellRenderer: SignalStrengthCell,
    sortable: false,
    filter: false,
    suppressColumnsToolPanel: true,
    getQuickFilterText: () => "",
  },
  {
    filter: false,
    sortable: false,
    enableRowGroup: false,
    enableValue: false,
    resizable: false,
    suppressHeaderMenuButton: true,
    colId: "actions",
    getQuickFilterText: () => "",
    cellRenderer: (props: ICellRendererParams<DeviceTableData, unknown>) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton variant="outlined">
            <EllipsisVerticalIcon className="h-6 w-6" />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>
            <Link
              href={`/devices/${props.data?.deviceId}`}
              className="w-full text-black no-underline"
            >
              View details
            </Link>
          </DropdownMenuItem>
          {props.data?.deviceType === "AAON" ||
          props.data?.deviceType === "BACnet Edge Controller" ? (
            <DropdownMenuItem onClick={() => selectDevice(props.data!)}>
              Information
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem onClick={() => markDeviceToDelete(props.data!)}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];
