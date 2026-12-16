import {
  AlertDispatcherAction,
  Alerts,
  DevicesTableCells,
} from "@nclarity/shared";
import { createColumnHelper } from "@nclarity/ui";
import { ColDef, ICellRendererParams } from "ag-grid-community";

import { EquipmentListCells } from "@/app/(private)/equipment/_core/components/cells";
import { EquipmentListWithSetting } from "@/app/(private)/equipment/_core/hooks/useEquipmentList";
import { scoreCardStore } from "../../hooks/scoreCardStore";

const columnHelper = createColumnHelper<
  EquipmentListWithSetting & {
    buildingId?: string;
  }
>();

export const dispatcherListColumns = [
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
  columnHelper.accessor("buildingName", {
    header: "Building Name",
    id: "Building Name",
    meta: {
      enableDrag: true,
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
    header: "Recommended Action",
    id: "Recommended Action",
    meta: {
      enableDrag: true,
    },
    cell: ({ row }) => (
      <AlertDispatcherAction
        shouldDisplayButton
        variant="outlined"
        equipmentId={row.original.equipmentId}
        onClick={() => {
          scoreCardStore.setState(() => ({
            shouldOpen: true,
            data: {
              buildingId: row.original.buildingId as string,
              equipmentId: row.original.equipmentId,
            },
          }));
        }}
      />
    ),
  }),
];

export const agDispatcherListColumns: ColDef[] = [
  {
    field: "equipmentName",
    headerName: "Equipment Name",
    cellRenderer: EquipmentListCells.EquipmentName,
    flex: 2,
  },
  {
    field: "profileName",
    headerName: "Profile Name",
    cellRenderer: EquipmentListCells.ProfileName,
    flex: 2,
  },
  {
    field: "buildingName",
    headerName: "Building Name",
  },
  {
    field: "pulseStatus",
    headerName: "Pulse Status",
    cellRenderer: DevicesTableCells.AgStatus,
    sortable: false,
  },
  {
    field: "equipmentCondition",
    headerName: "Equipment Condition",
    cellRenderer: EquipmentListCells.Condition,
  },
  {
    field: "activeInsights",
    headerName: "Active Insights",
    cellRenderer: Alerts.ListCell,
    filter: false,
    sortable: false,
    autoHeight: true,
    cellStyle: { whiteSpace: "normal", lineHeight: "1.4" },
    wrapText: true,
    flex: 2,
  },
  {
    field: "recommendedAction",
    headerName: "Recommended Action",
    cellRenderer: (
      props: ICellRendererParams<
        EquipmentListWithSetting & { buildingId: string },
        unknown
      >,
    ) => (
      <AlertDispatcherAction
        shouldDisplayButton
        variant="outlined"
        equipmentId={props.data?.equipmentId || ""}
        onClick={() => {
          scoreCardStore.setState(() => ({
            shouldOpen: true,
            data: {
              buildingId: props.data?.buildingId || "",
              equipmentId: props.data?.equipmentId || "",
            },
          }));
        }}
      />
    ),
    filter: false,
    sortable: false,
  },
];
