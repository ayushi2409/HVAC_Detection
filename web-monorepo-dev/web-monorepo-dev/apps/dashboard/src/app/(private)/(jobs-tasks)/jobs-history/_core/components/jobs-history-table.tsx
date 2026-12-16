"use client";

import { AgTable } from "@nclarity/ui";
import type { GridApi, RowClickedEvent } from "ag-grid-community";
import React, { useEffect, useRef, useState } from "react";

import { useJobsTasksSearchStore } from "../../../_core/store/use-jobs-tasks-search";
import { agJobHistoryColumnDefs } from "../../../jobs/_core/components/columns";
import { JobDetailsSheet } from "../../../jobs/_core/components/job-details-sheet";
import { useJobsDatasource } from "../../../jobs/_core/hooks/useJobsDatasource";
import { registerRefreshJobsGrid } from "../../../jobs/_core/store/use-jobs-grid";
import {
  HISTORY_JOB_STATUSES,
  type JobListItem,
} from "../../../jobs/_core/types/job-list";

function NoJobs() {
  return (
    <div className="grid h-full place-content-center">
      <p className="text-sm text-gray-500">No jobs found</p>
    </div>
  );
}

export function JobsHistoryTable() {
  const search = useJobsTasksSearchStore((state) => state.search);
  const [selectedJob, setSelectedJob] = useState<JobListItem | null>(null);
  const datasource = useJobsDatasource(search, HISTORY_JOB_STATUSES);
  const gridApiRef = useRef<GridApi | null>(null);

  useEffect(() => {
    const api = gridApiRef.current;

    if (!api) return;

    api.setGridOption("serverSideDatasource", datasource);
    api.refreshServerSide({ purge: true });
  }, [datasource]);

  return (
    <React.Fragment>
      <div className="h-[calc(100vh-200px)]">
        <AgTable<JobListItem>
          domLayout="normal"
          rowModelType="serverSide"
          serverSideDatasource={datasource}
          cacheBlockSize={20}
          columnDefs={agJobHistoryColumnDefs}
          noDataElement={NoJobs}
          tableKey="jobs-history-list"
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
