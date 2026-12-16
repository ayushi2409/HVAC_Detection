import { ColDef, ValueGetterParams } from "ag-grid-community";
import { DateTime } from "luxon";

import { getEquipmentName } from "@/app/(private)/(jobs-tasks)/jobs/_core/utils/equipment";
import type { TaskListItem } from "../types/task-list";
import { SelectJobCell } from "./select-job-cell";

export const agTaskColumnDefs: ColDef<TaskListItem>[] = [
  {
    colId: "checkbox",
    headerCheckboxSelection: true,
    checkboxSelection: true,
    width: 48,
    maxWidth: 48,
    minWidth: 48,
    pinned: "left",
    lockPinned: true,
    lockPosition: true,
    resizable: false,
    sortable: false,
    filter: false,
    enableRowGroup: false,
    suppressHeaderMenuButton: true,
    suppressColumnsToolPanel: true,
  },
  {
    field: "title",
    headerName: "Task Title",
    valueFormatter: (params) => params.value ?? "-",
    sortable: true,
    filter: false,
    enableRowGroup: false,
  },
  {
    colId: "job",
    headerName: "Job Title",
    valueGetter: (params: ValueGetterParams<TaskListItem>) =>
      params.data?.job?.title ?? null,
    cellRenderer: SelectJobCell,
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
    valueGetter: (params: ValueGetterParams<TaskListItem>) =>
      params.data ? getEquipmentName(params.data.equipment) : "-",
    sortable: false,
    filter: false,
    enableRowGroup: false,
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
    valueGetter: (params: ValueGetterParams<TaskListItem>) =>
      params.data
        ? DateTime.fromISO(params.data.createdAt).toFormat("LLL d, yyyy")
        : "-",
    sortable: true,
    filter: false,
    enableRowGroup: false,
  },
];
