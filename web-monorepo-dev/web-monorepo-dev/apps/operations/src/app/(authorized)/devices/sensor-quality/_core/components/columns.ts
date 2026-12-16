import { ColDef } from "ag-grid-community";

import { NullFieldsCell, SensorAbsentFieldsCell } from "./cells";

export type SensorQualityNullField = {
  field: string;
  count: number;
};

export type SensorQualityRecord = {
  name: string;
  deviceId: string;
  numberOfCircuit: number;
  totalRecords: number;
  nullFields: SensorQualityNullField[];
  sensorAbsentFields: string[];
};

export const sensorQualityGridColumns: ColDef<SensorQualityRecord>[] = [
  {
    field: "name",
    headerName: "Equipment Name",
    cellRenderer: "agGroupCellRenderer",
  },
  {
    field: "deviceId",
    headerName: "Device Id",
  },
  {
    field: "totalRecords",
    headerName: "No. of Records",
  },
  {
    field: "nullFields",
    headerName: "Null Fields",
    flex: 1,
    autoHeight: true,
    cellRenderer: NullFieldsCell,
  },
  {
    field: "sensorAbsentFields",
    headerName: "Completely Missing (100%)",
    flex: 1,
    autoHeight: true,
    cellRenderer: SensorAbsentFieldsCell,
  },
];
