import { ColDef } from "ag-grid-community";

import { TrainingLogsSummary } from "../trainingLogs.api";

export const trainingLogsGridColumns: ColDef<TrainingLogsSummary>[] = [
  {
    field: "totalDevices",
    headerName: "Total Devices",
    flex: 1,
    cellRenderer: "agGroupCellRenderer",
  },
  {
    field: "trainedCount",
    headerName: "Trained",
    flex: 1,
  },
  {
    field: "notTrainedCount",
    headerName: "Not Trained",
    flex: 1,
  },
  {
    field: "unattemptedCount",
    headerName: "Unattempted",
    flex: 1,
  },
];
