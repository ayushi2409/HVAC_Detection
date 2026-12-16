"use client";

import { AgTable } from "@nclarity/ui";
import type { GridApi, RowClickedEvent } from "ag-grid-community";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

import { useJobsTasksSearchStore } from "../../../_core/store/use-jobs-tasks-search";
import { useJobsDatasource } from "../hooks/useJobsDatasource";
import { peekPendingPublishSuccess } from "../store/use-job-publish-success-store";
import { registerRefreshJobsGrid } from "../store/use-jobs-grid";
import { ACTIVE_JOB_STATUSES, type JobListItem } from "../types/job-list";
import { agJobColumnDefs } from "./columns";
import { JobDetailsSheet } from "./job-details-sheet";

function NoJobs() {
  return (
    <div className="grid h-full place-content-center">
      <p className="text-sm text-gray-500">No jobs found</p>
    </div>
  );
}

export function JobsTable() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = useJobsTasksSearchStore((state) => state.search);
  const [selectedJob, setSelectedJob] = useState<JobListItem | null>(null);
  const datasource = useJobsDatasource(search, ACTIVE_JOB_STATUSES);
  const gridApiRef = useRef<GridApi | null>(null);

  const openJobId = searchParams.get("openJob");

  useEffect(() => {
    const api = gridApiRef.current;

    if (!api) return;

    api.setGridOption("serverSideDatasource", datasource);
    api.refreshServerSide({ purge: true });
  }, [datasource]);

  useEffect(() => {
    if (!openJobId) return;

    const pending = peekPendingPublishSuccess(openJobId);

    if (pending) setSelectedJob(pending.result.job);

    const remainingParams = new URLSearchParams(searchParams.toString());

    remainingParams.delete("openJob");
    const query = remainingParams.toString();

    router.replace(query ? `/jobs?${query}` : "/jobs");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openJobId, router]);

  return (
    <React.Fragment>
      <div className="h-[calc(100vh-200px)]">
        <AgTable<JobListItem>
          domLayout="normal"
          rowModelType="serverSide"
          serverSideDatasource={datasource}
          cacheBlockSize={20}
          columnDefs={agJobColumnDefs}
          noDataElement={NoJobs}
          tableKey="jobs-list-v2"
          getRowId={(params) => params.data.id}
          rowBuffer={0}
          onGridReady={(event) => {
            gridApiRef.current = event.api;
            registerRefreshJobsGrid(() =>
              event.api.refreshServerSide({ purge: true }),
            );
          }}
          onRowClicked={(event: RowClickedEvent<JobListItem>) =>
            setSelectedJob(event.data ?? null)
          }
        />
      </div>
      <JobDetailsSheet
        job={selectedJob}
        onOpenChange={(open) => !open && setSelectedJob(null)}
      />
    </React.Fragment>
  );
}
