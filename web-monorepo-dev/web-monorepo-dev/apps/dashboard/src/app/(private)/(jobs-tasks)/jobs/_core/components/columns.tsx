import { Badge } from "@nclarity/ui";
import {
  ColDef,
  ICellRendererParams,
  ValueGetterParams,
} from "ag-grid-community";
import { DateTime } from "luxon";

import {
  ACTIVE_JOB_STATUSES,
  HISTORY_JOB_STATUSES,
  JOB_STATUS_BADGE,
  type JobListItem,
  type JobStatus,
} from "../types/job-list";
import { getEquipmentName } from "../utils/equipment";

function buildJobColumnDefs(
  statusFilterValues: JobStatus[],
): ColDef<JobListItem>[] {
  return [
    {
      field: "title",
      headerName: "Job Title",
      valueFormatter: (params) => params.value ?? "-",
      sortable: true,
      filter: false,
      enableRowGroup: false,
    },
    {
      field: "jobDetails.departmentName",
      headerName: "Department",
      valueFormatter: (params) => params.value ?? "-",
      sortable: false,
      filter: false,
      enableRowGroup: false,
    },
    {
      field: "jobDetails.jobTagName",
      headerName: "Job Type",
      valueFormatter: (params) => params.value ?? "-",
      sortable: false,
      filter: false,
      enableRowGroup: false,
    },
    {
      field: "_count.tasks",
      headerName: "Task",
      cellRenderer: (props: ICellRendererParams<JobListItem, number>) => (
        <span className="text-brand font-semibold">{props.value}</span>
      ),
      sortable: false,
      filter: false,
      enableRowGroup: false,
    },
    {
      field: "building.name",
      headerName: "Building",
      valueFormatter: (params) => params.value ?? "-",
      sortable: false,
      filter: false,
      enableRowGroup: false,
    },
    {
      colId: "equipment",
      headerName: "Equipment",
      valueGetter: (params: ValueGetterParams<JobListItem>) =>
        params.data ? getEquipmentName(params.data.equipment) : "-",
      sortable: false,
      filter: false,
      enableRowGroup: false,
    },
    {
      field: "status",
      headerName: "Status",
      sortable: false,
      filter: "agSetColumnFilter",
      filterParams: {
        values: statusFilterValues,
        valueFormatter: (params: { value: JobListItem["status"] }) =>
          JOB_STATUS_BADGE[params.value]?.label ?? params.value,
      },
      enableRowGroup: false,
      cellRenderer: (
        props: ICellRendererParams<JobListItem, JobListItem["status"]>,
      ) => {
        if (!props.value) return "-";

        const { label, color, style } = JOB_STATUS_BADGE[props.value];

        return (
          <Badge color={color} style={style}>
            {label}
          </Badge>
        );
      },
    },
    {
      field: "createdBy.displayName",
      headerName: "Created by",
      valueFormatter: (params) => params.value ?? "-",
      sortable: false,
      filter: false,
      enableRowGroup: false,
    },
    {
      colId: "createdOn",
      headerName: "Created on",
      valueGetter: (params: ValueGetterParams<JobListItem>) =>
        params.data
          ? DateTime.fromISO(params.data.createdAt).toFormat("LLL d, yyyy")
          : "-",
      sortable: true,
      filter: false,
      enableRowGroup: false,
    },
  ];
}

export const agJobColumnDefs = buildJobColumnDefs(ACTIVE_JOB_STATUSES);
export const agJobHistoryColumnDefs = buildJobColumnDefs(HISTORY_JOB_STATUSES);
