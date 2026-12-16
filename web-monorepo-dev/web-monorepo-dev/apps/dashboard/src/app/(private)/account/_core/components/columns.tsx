"use client";

import { Badge } from "@nclarity/ui";
import { ColDef, ICellRendererParams } from "ag-grid-community";
import { DateTime } from "luxon";

import {
  UserRolesNameMap,
  UserStatusMap,
} from "@/app/(private)/account/_core/types";
import TableRowMenu from "@/components/table/RowMenu/tableRowMenu";
import type { GetAllUsersResponseData } from "@/core/services/users.service";

export type AgUsersListActions = {
  onEdit?: (data: GetAllUsersResponseData) => void;
  onDelete?: (data: GetAllUsersResponseData) => void;
};

export const getAgUsersColumns: (actions: AgUsersListActions) => ColDef[] = (
  actions: AgUsersListActions,
) => {
  return [
    {
      field: "displayName",
      headerName: "Name",
      cellRenderer: (
        props: ICellRendererParams<GetAllUsersResponseData, string>,
      ) => {
        const { value } = props;

        return <span className="font-medium text-black/80">{value}</span>;
      },
    },
    {
      field: "email",
      headerName: "Email",
      cellRenderer: (
        props: ICellRendererParams<GetAllUsersResponseData, string>,
      ) => {
        const { value } = props;

        return <span className="text-black/70">{value}</span>;
      },
    },
    {
      field: "role",
      headerName: "Role",
      minWidth: 140,
      sortable: true,
      cellRenderer: (
        props: ICellRendererParams<GetAllUsersResponseData, string>,
      ) => {
        const { data } = props;

        return (
          <span className="text-black/80">
            {data
              ? UserRolesNameMap[data.role as keyof typeof UserRolesNameMap]
              : ""}
          </span>
        );
      },
    },
    {
      headerName: "Region",
      sortable: false,
      filter: false,
      cellRenderer: (
        props: ICellRendererParams<GetAllUsersResponseData, unknown>,
      ) => {
        const { data } = props;

        if (!data) return null;

        return (
          <div className="flex h-full flex-row flex-wrap items-center gap-2">
            {data.regions.map((region) => (
              <Badge key={region.id} className="bg-brand-100/25 text-brand-400">
                {region.name}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      field: "lastSignInStamp",
      headerName: "Last Active",
      valueGetter: (params: { data?: GetAllUsersResponseData }) =>
        DateTime.fromISO(
          params.data?.lastSignInStamp as unknown as string,
        ).toBuildingTime("", "MM/dd/yyyy hh:mm a") ?? "",
    },
    {
      field: "status",
      headerName: "Status",
      cellRenderer: (
        props: ICellRendererParams<GetAllUsersResponseData, string>,
      ) => {
        const { data } = props;

        return (
          <span className="text-black/80">
            {data
              ? UserStatusMap[data.status as keyof typeof UserStatusMap]
              : ""}
          </span>
        );
      },
    },
    {
      width: 80,
      filter: false,
      sortable: false,
      suppressColumnsToolPanel: true,
      suppressMovable: true,
      colId: "actions",
      suppressHeaderMenuButton: true,
      suppressAutoSize: true,
      suppressFiltersToolPanel: true,
      suppressMenu: true,
      cellRenderer: (
        props: ICellRendererParams<GetAllUsersResponseData, unknown>,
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
