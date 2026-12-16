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
import { useRouter } from "next/navigation";
import React, { Fragment, useState } from "react";

import { AddAccount } from "@/app/(authorized)/accounts/_core/components/add";
import { DeleteAccount } from "@/app/(authorized)/accounts/_core/components/delete";
import { StartSupportSession } from "@/app/(authorized)/accounts/_core/components/startSupportSession";
import { AccountAttributes } from "@/app/(authorized)/accounts/_core/service";
import { useGetAllCorporationsQuery } from "@/core/queries/useGetAllAccounts.queries";

export function AccountsList() {
  const router = useRouter();
  const accountsQuery = useGetAllCorporationsQuery();
  const [shouldDelete, setShouldDelete] = useState<AccountAttributes | null>(
    null,
  );
  const [supportTarget, setSupportTarget] = useState<AccountAttributes | null>(
    null,
  );

  const columnDefs: ColDef[] = [
    {
      field: "companyName",
      headerName: "Corporate Name",
      cellStyle: { color: "#659E36" },
    },
    {
      field: "user.displayName",
      headerName: "Contact Name",
    },
    {
      field: "city",
      headerName: "City",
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
      cellRenderer: (props: ICellRendererParams<AccountAttributes>) => {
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
              <DropdownMenuItem
                onClick={() => router.push(`/accounts/${data.id}/edit`)}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShouldDelete(data)}>
                Delete
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSupportTarget(data)}>
                Start support session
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
        <h1 className="m-0 text-5xl font-bold text-black/80">Corporations</h1>
        <AddAccount />
      </div>

      {shouldDelete ? (
        <DeleteAccount
          values={shouldDelete}
          onCancel={() => setShouldDelete(null)}
          onSuccess={() => {
            accountsQuery.refetch();
            setShouldDelete(null);
          }}
        />
      ) : null}
      {supportTarget ? (
        <StartSupportSession
          account={supportTarget}
          onClose={() => setSupportTarget(null)}
        />
      ) : null}

      <AgTable<AccountAttributes>
        columnDefs={columnDefs}
        rowData={accountsQuery.data}
        loading={accountsQuery.isLoading}
        tableKey="accounts-list"
        autoSizeStrategy={{
          type: "fitGridWidth",
        }}
      />
    </Fragment>
  );
}
