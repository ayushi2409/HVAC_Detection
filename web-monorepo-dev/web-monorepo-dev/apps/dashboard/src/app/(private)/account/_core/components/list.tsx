"use client";

import { AgTable } from "@nclarity/ui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useMemo, useState } from "react";

import { getAgUsersColumns } from "@/app/(private)/account/_core/components/columns";
import Loader from "@/components/loader/Loader";
import { usersKeys } from "@/core/factories/queryKeys.factory";
import UsersService, {
  GetAllUsersResponseData,
} from "@/core/services/users.service";
import { DeleteUser } from "./delete";
import { EditUser } from "./edit";

export type UserWithSetting = GetAllUsersResponseData;

export default function UsersListFeature() {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState<
    GetAllUsersResponseData | undefined
  >();
  const [shouldDelete, setShouldDelete] = useState<
    GetAllUsersResponseData | undefined
  >();

  const usersQuery = useQuery({
    queryKey: usersKeys.list,
    queryFn: () => UsersService.getAllUsers(),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });

  const users: UserWithSetting[] = usersQuery.data ?? [];
  const columnDefs = useMemo(
    () =>
      getAgUsersColumns({
        onEdit: (user) => setIsEditing(user),
        onDelete: (user) => setShouldDelete(user),
      }),
    [],
  );

  return (
    <React.Fragment>
      {usersQuery.isLoading ? <Loader /> : null}
      {usersQuery.isSuccess ? (
        <React.Fragment>
          {isEditing !== undefined ? (
            <EditUser
              values={isEditing}
              onClose={() => setIsEditing(undefined)}
              onSuccess={() => {
                queryClient.invalidateQueries(usersKeys.list);
                setIsEditing(undefined);
              }}
            />
          ) : null}
          {shouldDelete !== undefined ? (
            <DeleteUser
              values={shouldDelete}
              onCancel={() => setShouldDelete(undefined)}
              onSuccess={() => {
                queryClient.invalidateQueries(usersKeys.list);
                setShouldDelete(undefined);
              }}
            />
          ) : null}

          <AgTable
            data-cy="users-table"
            rowData={users}
            loading={usersQuery.isLoading}
            tableKey="users-list"
            columnDefs={columnDefs}
          />
        </React.Fragment>
      ) : null}
    </React.Fragment>
  );
}
