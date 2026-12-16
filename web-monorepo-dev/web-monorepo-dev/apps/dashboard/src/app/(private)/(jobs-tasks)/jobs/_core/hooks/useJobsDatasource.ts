import { createCursorDatasource } from "@nclarity/shared";
import { IServerSideDatasource } from "ag-grid-community";
import { useMemo } from "react";

import { JobsService } from "../services/jobs.service";
import type { JobListItem, JobStatus } from "../types/job-list";

export const FILTER_ALLOWLIST: string[] = ["status"];

const SORT_FIELD_MAP: Record<string, "createdAt" | "title"> = {
  title: "title",
  createdOn: "createdAt",
};

export function useJobsDatasource(
  search: string,
  statuses: JobStatus[],
): IServerSideDatasource {
  return useMemo<IServerSideDatasource>(
    () =>
      createCursorDatasource<JobListItem>({
        allowlist: { filter: FILTER_ALLOWLIST },
        fetchPage: async ({ limit, cursor, sort, filter }) => {
          const activeSort = sort[0];
          const sortField = activeSort
            ? SORT_FIELD_MAP[activeSort.field]
            : undefined;
          const statusFilter = filter.status as
            | { values?: JobStatus[] }
            | undefined;
          const status = statusFilter?.values?.length
            ? statusFilter.values
            : statuses;

          const response = await JobsService.getJobsServerSide({
            limit,
            cursor,
            status,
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
    [search, statuses],
  );
}
