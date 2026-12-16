import { createCursorDatasource } from "@nclarity/shared";
import { IServerSideDatasource } from "ag-grid-community";
import { useMemo } from "react";

import { TasksService } from "../services/tasks.service";
import type { TaskListItem } from "../types/task-list";

export const FILTER_ALLOWLIST: string[] = [];

const SORT_FIELD_MAP: Record<string, "createdAt" | "title"> = {
  title: "title",
  createdOn: "createdAt",
};

export function useTasksDatasource(search: string): IServerSideDatasource {
  return useMemo<IServerSideDatasource>(
    () =>
      createCursorDatasource<TaskListItem>({
        allowlist: { filter: FILTER_ALLOWLIST },
        fetchPage: async ({ limit, cursor, sort }) => {
          const activeSort = sort[0];
          const sortField = activeSort
            ? SORT_FIELD_MAP[activeSort.field]
            : undefined;

          const response = await TasksService.getTasksServerSide({
            limit,
            cursor,
            sort: sortField,
            order: sortField ? activeSort.direction : undefined,
            search: search || undefined,
          });

          return {
            data: response.data,
            pagination: {
              nextCursor: response.pagination?.nextCursor ?? null,
              hasMore: response.pagination?.hasMore ?? false,
            },
          };
        },
        mapRow: (row) => row,
      }),
    [search],
  );
}
