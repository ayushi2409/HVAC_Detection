"use client";

import { Badge, IconButton } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { EllipsisVerticalIcon } from "@heroicons/react/24/solid";
import { Building } from "@nclarityai/contracts";
import { ColDef, ICellRendererParams } from "ag-grid-community";
import Link from "next/link";

import EquipmentBadges from "@/app/(private)/buildings/_core/components/EquipmentBadges";
import { markBuildingToDelete } from "@/app/(private)/buildings/_core/store/actions";
import { formatPosition } from "@/core/helpers/formatPosition";
import type { BuildingsWithCustomers } from "../client";

export const buildingColumns: ColDef[] = [
  {
    field: "name",
    headerName: "Building name",
    cellRenderer: (
      props: ICellRendererParams<BuildingsWithCustomers, string>,
    ) => {
      const { value, data } = props;

      return (
        <Link
          href={`/buildings/${data?.id}`}
          className="text-brand no-underline"
        >
          {value}
        </Link>
      );
    },
  },
  {
    field: "region",
    headerName: "Region",
    cellRenderer: (
      props: ICellRendererParams<
        BuildingsWithCustomers,
        BuildingsWithCustomers["region"]
      >,
    ) => {
      const { value } = props;

      if (!value) return null;

      return (
        <div>
          <Badge
            key={props.data?.id}
            className="mr-2 rounded-sm"
            color="region"
          >
            {value?.name}
          </Badge>
        </div>
      );
    },
  },
  {
    field: "address",
    headerName: "Address",
    cellRenderer: (
      props: ICellRendererParams<BuildingsWithCustomers, string | undefined>,
    ) => {
      const { value, data } = props;

      if (value) {
        return value;
      }

      return (
        <p>
          {formatPosition(
            Number(data?.longitude?.toFixed(5) ?? 0),
            Number(data?.latitude?.toFixed(5) ?? 0),
          )}
        </p>
      );
    },
  },
  {
    field: "city",
    headerName: "City",
  },
  {
    field: "customer.name",
    headerName: "Customer",
  },
  {
    field: "equipment",
    headerName: "Equipment",
    filter: false,
    sortable: false,
    width: 550,
    wrapText: true,
    autoHeight: true,
    cellStyle: {
      display: "block",
      whiteSpace: "normal",
      overflow: "visible",
    },
    cellRenderer: (
      props: ICellRendererParams<
        BuildingsWithCustomers,
        BuildingsWithCustomers["equipment"]
      >,
    ) => {
      return <EquipmentBadges equipment={props.value} />;
    },
  },
  {
    filter: false,
    sortable: false,
    enableRowGroup: false,
    enableValue: false,
    resizable: false,
    suppressHeaderMenuButton: true,
    colId: "actions",
    cellRenderer: (props: ICellRendererParams<Building, unknown>) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton variant="outlined">
            <EllipsisVerticalIcon className="h-6 w-6" />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem asChild>
            <Link
              className="text-inherit no-underline"
              href={`/buildings/${props.data?.id}/edit`}
            >
              Edit
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => markBuildingToDelete(props.data?.id ?? "")}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
    suppressColumnsToolPanel: true,
    width: 60,
  },
];
