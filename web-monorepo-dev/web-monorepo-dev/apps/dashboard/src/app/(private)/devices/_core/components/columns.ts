"use client";

import { DevicesTableCells } from "@nclarity/shared";
import { createColumnHelper } from "@nclarity/ui";
import { ColDef } from "ag-grid-community";

import { DeviceResponseData } from "@/app/(private)/devices/_core/service";

const columnHelper = createColumnHelper<DeviceResponseData>();

export const devicesListColumns = [
  columnHelper.accessor("deviceId", {
    header: "Pulse #",
    id: "Pulse #",
    enableHiding: false,
    enableSorting: true,
    meta: {
      enableDrag: false,
    },
    cell: ({ row }) => row.original.deviceId,
  }),
  columnHelper.accessor("state", {
    header: "State",
    id: "State",
    enableSorting: true,
    enableColumnFilter: false,
    meta: {
      enableDrag: true,
    },
  }),
  columnHelper.accessor("equipment.statusRecord.condition", {
    header: "Condition",
    id: "Condition",
    enableSorting: true,
    enableColumnFilter: false,
    meta: {
      enableDrag: true,
    },
    cell: DevicesTableCells.Condition,
  }),
  columnHelper.display({
    header: "Status",
    id: "Status",
    enableColumnFilter: false,
    enableSorting: true,
    meta: {
      enableDrag: true,
    },
    cell: DevicesTableCells.Status,
  }),
  columnHelper.accessor("equipment.building.name", {
    header: "Building Name",
    id: "Building Name",
    enableSorting: true,
    meta: {
      enableDrag: true,
      shouldHide: true,
    },
  }),
  columnHelper.accessor("equipment.building.city", {
    header: "City",
    id: "City",
    enableSorting: true,
    meta: {
      enableDrag: true,
    },
  }),
  columnHelper.display({
    header: "Firmware Version",
    id: "Firmware Version",
    enableSorting: true,
    enableColumnFilter: false,
    meta: {
      enableDrag: true,
    },
    cell: DevicesTableCells.FirmwareVersion,
  }),
  columnHelper.display({
    header: "IP Address",
    id: "IP Address",
    enableSorting: true,
    enableColumnFilter: false,
    meta: {
      enableDrag: true,
    },
    cell: DevicesTableCells.LocalIp,
  }),
  columnHelper.display({
    header: "Last Report",
    id: "Last Report",
    enableSorting: true,
    meta: {
      enableDrag: true,
    },
    cell: DevicesTableCells.LastReport,
  }),
  columnHelper.display({
    header: "Signal Strength",
    id: "Signal Strength",
    enableColumnFilter: false,
    meta: {
      enableDrag: true,
    },
    cell: DevicesTableCells.SignalStrength,
  }),
];

export const agColumns: ColDef<DeviceResponseData>[] = [
  { field: "deviceId", headerName: "Pulse #" },
  { field: "state", headerName: "State" },
  {
    field: "equipment.statusRecord.condition",
    headerName: "Condition",
    cellRenderer: DevicesTableCells.AgCondition,
  },
  {
    field: "status",
    headerName: "Status",
    cellRenderer: DevicesTableCells.AgStatus,
    filter: false,
    sortable: false,
  },
  {
    field: "equipment.building.name",
    headerName: "Building Name",
  },
  {
    field: "equipment.building.city",
    headerName: "City",
  },
  {
    colId: "fwVersion",
    headerName: "Firmware Version",
    cellRenderer: DevicesTableCells.AgFirmwareVersion,
    filter: false,
    sortable: false,
  },
  {
    colId: "ipAddress",
    headerName: "IP Address",
    filter: false,
    cellRenderer: DevicesTableCells.AgLocalIp,
    sortable: false,
  },
  {
    colId: "lastReport",
    headerName: "Last Report",
    cellRenderer: DevicesTableCells.AgLastReport,
    filter: false,
    sortable: false,
  },
  {
    colId: "signalStrength",
    headerName: "Signal Strength",
    cellRenderer: DevicesTableCells.AgSignalStrength,
    filter: false,
    sortable: false,
  },
];
