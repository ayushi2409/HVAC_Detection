"use client";

import { AgTable, IconButton } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { EllipsisVerticalIcon } from "@heroicons/react/24/solid";
import { ColDef, ICellRendererParams } from "ag-grid-community";
import React, { Fragment } from "react";

import { AddOpsUser } from "@/app/(authorized)/users/_core/components/add";
import useOpsUserResetPassword from "@/core/mutations/opsUsers.mutations";
import useGetAllUsersQuery from "@/core/queries/useGetAllOpsUsers.queries";
import { OpsUserAttributes } from "@/core/types";
import DeleteOpsUser from "@/views/OpsUsers/DeleteOpsUser/DeleteOpsUser.component";
import EditOpsUser from "@/views/OpsUsers/EditOpsUser/EditOpsUser.component";
import { useUserOperationsStore } from "@/views/OpsUsers/_core/store/userOperations";

export function OpsUsersList() {
  const usersQuery = useGetAllUsersQuery();
  const { isEditing, userToDelete, setEditing, setUserToDelete } =
    useUserOperationsStore();
  const resetPasswordMutation = useOpsUserResetPassword();

  const columnDefs: ColDef[] = [
    {
      field: "displayName",
      headerName: "User Name",
      cellStyle: { color: "#659E36" },
    },
    {
      field: "email",
      headerName: "Email Address",
    },
    {
      field: "role",
      headerName: "User Role",
    },
    {
      filter: false,
      sortable: false,
      enableRowGroup: false,
      enableValue: false,
      resizable: false,
      suppressHeaderMenuButton: true,
      suppressColumnsToolPanel: true,
      colId: "actions",
      width: 60,
      cellRenderer: (props: ICellRendererParams<OpsUserAttributes>) => {
        const { data } = props;

        if (!data) return;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton variant="outlined">
                <EllipsisVerticalIcon className="h-6 w-6" />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setEditing(data)}>
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setUserToDelete(data)}>
                Delete
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => resetPasswordMutation.mutate(data.id)}
              >
                Reset Password
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <Fragment>
      <div className="flex items-center justify-between">
        <h1 className="m-0 text-5xl font-bold text-black/80">Users</h1>
        <AddOpsUser onSuccess={() => usersQuery.refetch()} />
      </div>

      {isEditing ? (
        <EditOpsUser
          values={isEditing}
          onClose={() => setEditing(null)}
          onSuccess={() => {
            usersQuery.refetch();
            setEditing(null);
          }}
        />
      ) : null}
      {userToDelete ? (
        <DeleteOpsUser
          values={userToDelete}
          onCancel={() => setUserToDelete(null)}
          onSuccess={() => {
            usersQuery.refetch();
            setUserToDelete(null);
          }}
        />
      ) : null}

      <AgTable<OpsUserAttributes>
        tableKey="ops-users-list"
        columnDefs={columnDefs}
        rowData={usersQuery.data}
        loading={usersQuery.isLoading}
        autoSizeStrategy={{
          type: "fitGridWidth",
        }}
      />
    </Fragment>
  );
}
