import { Alerts, DevicesTableCells } from "@nclarity/shared";
import { createColumnHelper } from "@nclarity/ui";
import { ColDef, ICellRendererParams } from "ag-grid-community";
import { DateTime } from "luxon";

import { EquipmentListCells } from "@/app/(private)/equipment/_core/components/cells";
import { EquipmentListWithSetting } from "@/app/(private)/equipment/_core/hooks/useEquipmentList";

const columnHelper = createColumnHelper<EquipmentListWithSetting>();

export const equipmentListColumns = [
  columnHelper.accessor("equipmentName", {
    header: "Equipment Name",
    id: "Equipment Name",
    enableHiding: false,
    meta: {
      enableDrag: false,
    },
    cell: EquipmentListCells.EquipmentName,
  }),
  columnHelper.accessor("profileName", {
    header: "Profile Name",
    id: "Profile Name",
    meta: {
      enableDrag: true,
    },
    cell: EquipmentListCells.ProfileName,
  }),
  columnHelper.accessor("deviceType", {
    header: "Device Type",
    id: "Device Type",
    meta: {
      enableDrag: true,
    },
  }),
  columnHelper.accessor("buildingName", {
    header: "Building Name",
    id: "Building Name",
    meta: {
      enableDrag: true,
    },
  }),
  columnHelper.accessor("gatewayId", {
    header: "Gateway id",
    id: "Gateway id",
    enableColumnFilter: false,
    meta: {
      enableDrag: true,
    },
    cell: ({ getValue }) => getValue() ?? "-",
  }),
  columnHelper.accessor("installDate", {
    header: "Age (years)",
    id: "Age (years)",
    enableColumnFilter: false,
    meta: {
      enableDrag: true,
    },
    cell: ({ row }) => {
      const timestamp = row.original.installDate;

      return timestamp
        ? `${DateTime.now()
            .diff(DateTime.fromMillis(timestamp), "years")
            .years.toFixed(0)}`
        : undefined;
    },
  }),
  columnHelper.display({
    header: "Pulse Status",
    id: "Pulse Status",
    meta: {
      enableDrag: true,
    },
    cell: DevicesTableCells.Status,
  }),
  columnHelper.accessor("equipmentCondition", {
    header: "Equipment Condition",
    id: "Equipment Condition",
    meta: {
      enableDrag: true,
    },
    cell: EquipmentListCells.Condition,
  }),
  columnHelper.accessor(
    (row) => {
      const alerts = row.activeInsights;

      return alerts?.map((item) => item.alert.name).join(", ");
    },
    {
      header: "Active Insights",
      id: "Active Insights",
      enableColumnFilter: false,
      meta: {
        enableDrag: true,
      },
      cell: Alerts.ListCell,
    },
  ),
  columnHelper.display({
    header: "Pulse #",
    id: "Pulse #",
    meta: {
      enableDrag: true,
    },
    cell: ({ row }) => {
      if (!row.original.deviceId) {
        return "-";
      }

      return row.original.pulseId;
    },
  }),
  columnHelper.display({
    header: "",
    id: "actions",
    enableSorting: false,
    enableHiding: false,
    enableColumnFilter: false,
    meta: {
      enableDrag: false,
    },
    cell: EquipmentListCells.Actions,
  }),
];

export const agColumnDefs: ColDef[] = [
  {
    field: "equipmentName",
    headerName: "Equipment Name",
    cellRenderer: EquipmentListCells.EquipmentName,
  },
  {
    field: "profileName",
    headerName: "Profile Name",
    cellRenderer: EquipmentListCells.ProfileName,
    filter: false,
    sortable: false,
  },
  {
    field: "deviceType",
    headerName: "Device Type",
    filter: false,
    sortable: false,
    valueFormatter: (params) => params.value || "-",
  },
  {
    field: "buildingName",
    headerName: "Building Name",
    filter: false,
    sortable: false,
  },
  {
    field: "gatewayId",
    width: 120,
    headerName: "Gateway id",
    valueFormatter: (params) => params.value ?? "-",
    filter: false,
    sortable: false,
  },
  {
    width: 120,
    headerName: "Age (years)",
    cellRenderer: (
      props: ICellRendererParams<EquipmentListWithSetting, unknown>,
    ) => {
      const timestamp = props?.data?.installDate;

      return timestamp
        ? `${DateTime.now()
            .diff(DateTime.fromMillis(timestamp), "years")
            .years.toFixed(0)}`
        : "-";
    },
    filter: false,
    sortable: false,
  },
  {
    headerName: "Pulse status",
    cellRenderer: DevicesTableCells.AgStatus,
    filter: false,
    sortable: false,
    enableRowGroup: false,
  },
  {
    field: "equipment.equipmentCondition",
    headerName: "Equipment condition",
    cellRenderer: EquipmentListCells.Condition,
    valueGetter: (params: { data: EquipmentListWithSetting }) => {
      return `${params?.data?.equipmentCondition}`;
    },
    filter: false,
    sortable: false,
  },
  {
    headerName: "Active insights",
    cellRenderer: Alerts.ListCell,
    filter: false,
    sortable: false,
    autoHeight: true,
    cellStyle: { whiteSpace: "normal", lineHeight: "1.4" },
    wrapText: true,
    enableRowGroup: false,
  },
  {
    field: "thermostatTemperature",
    headerName: "Space temperature",
    cellRenderer: EquipmentListCells.SpaceTemperature,
    filter: false,
    enableRowGroup: false,
    sortable: false,
  },
  {
    width: 150,
    headerName: "Pulse #",
    cellRenderer: (
      props: ICellRendererParams<
        EquipmentListWithSetting,
        EquipmentListWithSetting
      >,
    ) => {
      const equipment = props?.data;

      if (!equipment?.deviceId) {
        return "-";
      }

      return equipment?.pulseId;
    },
    filter: false,
    sortable: false,
    enableRowGroup: false,
  },
  {
    colId: "modelStatus",
    field: "modelStatus",
    headerName: "Model Status",
    cellRenderer: EquipmentListCells.ModelStatus,
    filter: false,
    sortable: false,
    enableRowGroup: false,
  },
  {
    headerName: "",
    width: 60,
    filter: false,
    sortable: false,
    enableRowGroup: false,
    cellRenderer: EquipmentListCells.Actions,
  },
];

export const groupColumnDef = {
  headerName: "Equipment Name",
  minWidth: 250,
  cellRendererParams: {
    suppressCount: false,
    innerRenderer: EquipmentListCells.EquipmentName,
  },
};
