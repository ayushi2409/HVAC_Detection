"use client";

import { AgTable } from "@nclarity/ui";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { getAgUsersColumns } from "@/app/(private)/account/_core/components/columns";
import Loader from "@/components/loader/Loader";
import { usersKeys } from "@/core/factories/queryKeys.factory";
import UsersService from "@/core/services/users.service";

export function UsersList() {
  const usersQuery = useQuery({
    queryKey: usersKeys.list,
    queryFn: () => UsersService.getAllUsers(),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const users = usersQuery.data ?? [];

  const columnDefs = useMemo(
    () => getAgUsersColumns({}).filter((col) => col.colId !== "actions"),
    [],
  );

  if (usersQuery.isLoading) {
    return <Loader />;
  }

  return (
    <AgTable
      data-cy="users-table-settings"
      rowData={users}
      loading={usersQuery.isLoading}
      tableKey="users-list-settings"
      columnDefs={columnDefs}
    />
  );
}
