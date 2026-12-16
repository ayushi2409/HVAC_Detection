"use client";

import { AgTable, agGridNclarityTheme } from "@nclarity/ui";
import type { GridApi, RowClickedEvent } from "ag-grid-community";
import React, { useEffect, useRef, useState } from "react";

import { useJobsTasksSearchStore } from "../../../_core/store/use-jobs-tasks-search";
import { JobDetailsSheet } from "../../../jobs/_core/components/job-details-sheet";
import { JobsService } from "../../../jobs/_core/services/jobs.service";
import type { JobListItem } from "../../../jobs/_core/types/job-list";
import { getEquipmentName } from "../../../jobs/_core/utils/equipment";
import { useTasksDatasource } from "../hooks/useTasksDatasource";
import {
  registerClearGridSelection,
  registerRefreshTasksGrid,
  setSelectedTasks,
} from "../store/use-task-selection";
import type { TaskListItem } from "../types/task-list";
import { agTaskColumnDefs } from "./columns";
import { EditTaskSheet } from "./edit-task-sheet";

const tasksGridTheme = agGridNclarityTheme.withParams({
  focusShadow: "none",
});

function NoTasks() {
  return (
    <div className="grid h-full place-content-center">
      <p className="text-sm text-gray-500">No tasks found</p>
    </div>
  );
}

export function TasksTable() {
  const search = useJobsTasksSearchStore((state) => state.search);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<TaskListItem | null>(null);
  const [jobForDetails, setJobForDetails] = useState<JobListItem | null>(null);
  const datasource = useTasksDatasource(search);
  const gridApiRef = useRef<GridApi | null>(null);

  useEffect(() => {
    const api = gridApiRef.current;

    if (!api) return;

    api.setGridOption("serverSideDatasource", datasource);
    api.refreshServerSide({ purge: true });
  }, [datasource]);

  const handleJobReady = async (jobId: string, equipmentId: string) => {
    const jobs = await JobsService.getJobs({ equipmentId, status: "IN_DRAFT" });
    const job = jobs.data.find((item) => item.id === jobId) ?? null;

    if (job) setJobForDetails(job);
  };

  return (
    <React.Fragment>
      <div className="h-[calc(100vh-200px)]">
        <AgTable<TaskListItem>
          suppressRowClickSelection
          domLayout="normal"
          rowModelType="serverSide"
          serverSideDatasource={datasource}
          cacheBlockSize={20}
          columnDefs={agTaskColumnDefs}
          noDataElement={NoTasks}
          tableKey="tasks-list"
          getRowId={(params) => params.data.id}
          rowSelection="multiple"
          theme={tasksGridTheme}
          rowBuffer={0}
          onGridReady={(event) => {
            gridApiRef.current = event.api;
            registerClearGridSelection(() => event.api.deselectAll());
            registerRefreshTasksGrid(() =>
              event.api.refreshServerSide({ purge: true }),
            );
          }}
          onSelectionChanged={(event) =>
            setSelectedTasks(event.api.getSelectedRows())
          }
          onRowClicked={(event: RowClickedEvent<TaskListItem>) => {
            const target = event.event?.target as HTMLElement | null;

            if (
              target?.closest('.ag-selection-checkbox, [aria-haspopup="menu"]')
            )
              return;

            setSelectedTaskId(event.data?.id ?? null);
            setSelectedTask(event.data ?? null);
          }}
        />
      </div>
      {selectedTask ? (
        <EditTaskSheet
          open={!!selectedTaskId}
          taskId={selectedTask.id}
          title={selectedTask.title}
          description={selectedTask.description ?? undefined}
          jobId={selectedTask.job?.id}
          jobTitle={selectedTask.job?.title}
          equipment={{
            buildingId: selectedTask.building.id,
            buildingName: selectedTask.building.name,
            equipmentId: selectedTask.equipment.id,
            equipmentName: getEquipmentName(selectedTask.equipment),
          }}
          onJobReady={handleJobReady}
          onOpenChange={(open: boolean) => !open && setSelectedTaskId(null)}
        />
      ) : null}
      <JobDetailsSheet
        job={jobForDetails}
        onOpenChange={(isOpen) => {
          if (!isOpen) setJobForDetails(null);
        }}
      />
    </React.Fragment>
  );
}
