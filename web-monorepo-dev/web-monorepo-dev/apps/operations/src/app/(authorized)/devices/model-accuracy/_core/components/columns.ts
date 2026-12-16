import { ColDef } from "ag-grid-community";

import { ModelAccuracyRecord } from "../modelAccuracy.api";

export const modelAccuracyGridColumns: ColDef<ModelAccuracyRecord>[] = [
  {
    field: "deviceId",
    headerName: "Pulse Id",
    flex: 1,
    cellRenderer: "agGroupCellRenderer",
  },
  {
    field: "equipmentName",
    headerName: "Equipment Name",
    flex: 1,
  },
  {
    field: "buildingName",
    headerName: "Building Name",
    flex: 1,
  },
  {
    field: "systemType",
    headerName: "System Type",
    flex: 1,
  },
  {
    field: "totalCount",
    headerName: "Total",
    flex: 1,
  },
  {
    field: "correctCount",
    headerName: "Correct",
    flex: 1,
  },
  {
    field: "falsePositiveCount",
    headerName: "False Positive",
    flex: 1,
  },
];
