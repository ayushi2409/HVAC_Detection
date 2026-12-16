"use client";

import { Avatar, Chip } from "@mui/material";
import { ColDef, ICellRendererParams } from "ag-grid-community";
import clsx from "classnames";
import Link from "next/link";

import { formatPhone } from "@/app/(private)/buildings/[buildingId]/_core/hooks/formatPhone";
import TableRowMenu from "@/components/table/RowMenu/tableRowMenu";
import type { CustomerWithBuildings } from "@/core/services/customers.service";

export type AgCustomerListActions = {
  onEdit?: (data: CustomerWithBuildings) => void;
  onDelete?: (data: CustomerWithBuildings) => void;
};

export const getAgCustomerAgColumns: (
  actions: AgCustomerListActions,
) => ColDef[] = (actions: AgCustomerListActions) => {
  return [
    {
      headerName: "Logo",
      width: 100,
      filter: false,
      sortable: false,
      wrapText: true,
      autoHeight: true,
      cellRenderer: (
        props: ICellRendererParams<CustomerWithBuildings, unknown>,
      ) => {
        const { data } = props;

        return (
          <div className="my-2 flex max-h-max w-full items-center justify-center">
            <Avatar
              className="h-12 w-12"
              src={data?.logo ?? ""}
              alt={data?.name}
            />
          </div>
        );
      },
    },
    {
      field: "name",
      headerName: "Customer name",
      cellRenderer: (
        props: ICellRendererParams<CustomerWithBuildings, string>,
      ) => {
        const { value, data } = props;

        return (
          <Link
            href={`/customers/${data?.id}`}
            className="text-brand no-underline"
          >
            {value}
          </Link>
        );
      },
      comparator: (a?: string, b?: string) => {
        if (!a || !b) {
          return 0;
        }

        return a.localeCompare(b, "en-US", { sensitivity: "base" });
      },
    },
    {
      headerName: "Buildings",
      filter: false,
      sortable: false,
      wrapText: true,
      autoHeight: true,
      cellStyle: {
        display: "block",
        whiteSpace: "normal",
        overflow: "visible",
      },
      width: 600,
      valueGetter: (params: { data?: CustomerWithBuildings }) =>
        params.data?.customerBuildings.map((b) => b.name).join(", ") ?? "",
      cellRenderer: (
        props: ICellRendererParams<
          CustomerWithBuildings,
          CustomerWithBuildings["customerBuildings"]
        >,
      ) => {
        const { data } = props;

        return (
          <div>
            {data?.customerBuildings.map((building) => {
              const params = new URLSearchParams();

              params.append("buildingId", building.id);
              const queryString = params.toString();

              return (
                <Chip
                  key={building.id}
                  size="small"
                  label={
                    <Link
                      className="text-inherit no-underline"
                      href={`/equipment?${queryString}`}
                    >
                      {building.name}
                    </Link>
                  }
                  classes={{
                    root: clsx("mr-2 rounded-sm", {
                      "alert-stable":
                        building.condition === "Stable" ||
                        building.condition === undefined,
                      "alert-general": building.condition === "General",
                      "alert-moderate": building.condition === "Moderate",
                      "alert-critical": building.condition === "Critical",
                      "alert-reviewed": building.condition === "Reviewed",
                    }),
                  }}
                />
              );
            })}
          </div>
        );
      },
    },
    {
      headerName: "Customer contact",
      valueGetter: (params: { data?: CustomerWithBuildings }) =>
        formatPhone(params.data?.phone ?? undefined) ?? "",
    },
    {
      filter: false,
      sortable: false,
      enableRowGroup: false,
      enableValue: false,
      resizable: false,
      suppressHeaderMenuButton: true,
      colId: "actions",
      suppressColumnsToolPanel: true,
      width: 60,
      cellRenderer: (
        props: ICellRendererParams<CustomerWithBuildings, unknown>,
      ) => {
        const { data } = props;

        if (!data) return null;

        return (
          <TableRowMenu
            handleEdit={() => actions?.onEdit?.(data)}
            handleDelete={() => actions?.onDelete?.(data)}
          />
        );
      },
    },
  ];
};
