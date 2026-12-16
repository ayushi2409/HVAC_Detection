import { DevicesTableCells } from "@nclarity/shared";
import { TSDB } from "@nclarityai/contracts";
import { ColDef, ValueGetterParams } from "ag-grid-community";

import {
  MeasureCell,
  PressureCell,
  PulseIdCell,
  TemperatureCell,
  TimestampCell,
} from "./cells";

export const deviceAuditGridColumns: ColDef[] = [
  {
    field: "deviceId",
    headerName: "Pulse",
    pinned: "left",
    lockPinned: true,
    cellRenderer: PulseIdCell,
  },
  {
    field: "_time",
    headerName: "Last Timestamp",
    cellRenderer: TimestampCell,
  },

  {
    headerName: "Fw Version",
    field: "firmwareVersion",
    cellRenderer: DevicesTableCells.AgFirmwareVersion,
    valueGetter: (params: ValueGetterParams<TSDB.TelemetryRecord>) => {
      return params.data?.fw;
    },
  },
  {
    field: "seq",
    headerName: "Seq",
    cellRenderer: MeasureCell,
  },
  {
    field: "radb-1",
    headerName: "radb-1",
    cellRenderer: TemperatureCell,
  },
  {
    field: "sadb-1",
    headerName: "sadb-1",
    cellRenderer: TemperatureCell,
  },
  {
    field: "oadb-1",
    headerName: "oadb-1",
    cellRenderer: TemperatureCell,
  },
  {
    field: "oarh-1",
    headerName: "oarh-1",
    cellRenderer: TemperatureCell,
  },
  {
    field: "rarh-1",
    headerName: "rarh-1",
    cellRenderer: TemperatureCell,
  },
  {
    field: "sarh-1",
    headerName: "sarh-1",
    cellRenderer: TemperatureCell,
  },
  {
    field: "spc-1",
    headerName: "spc-1",
    cellRenderer: PressureCell,
  },
  {
    field: "llpc-1",
    headerName: "llpc-1",
    cellRenderer: PressureCell,
  },
  {
    field: "sltc-1",
    headerName: "sltc-1",
    cellRenderer: TemperatureCell,
  },
  {
    field: "lltc-1",
    headerName: "lltc-1",
    cellRenderer: TemperatureCell,
  },
  {
    field: "spc-2",
    headerName: "spc-2",
    cellRenderer: PressureCell,
  },
  {
    field: "spc-3",
    headerName: "spc-3",
    cellRenderer: PressureCell,
  },
  {
    field: "spc-4",
    headerName: "spc-4",
    cellRenderer: PressureCell,
  },
  {
    field: "llpc-2",
    headerName: "llpc-2",
    cellRenderer: PressureCell,
  },
  {
    field: "llpc-3",
    headerName: "llpc-3",
    cellRenderer: PressureCell,
  },
  {
    field: "llpc-4",
    headerName: "llpc-4",
    cellRenderer: PressureCell,
  },
  {
    field: "sltc-2",
    headerName: "sltc-2",
    cellRenderer: TemperatureCell,
  },
  {
    field: "sltc-3",
    headerName: "sltc-3",
    cellRenderer: TemperatureCell,
  },
  {
    field: "sltc-4",
    headerName: "sltc-4",
    cellRenderer: TemperatureCell,
  },
  {
    field: "lltc-2",
    headerName: "lltc-2",
    cellRenderer: TemperatureCell,
  },
  {
    field: "lltc-3",
    headerName: "lltc-3",
    cellRenderer: TemperatureCell,
  },
  {
    field: "lltc-4",
    headerName: "lltc-4",
    cellRenderer: TemperatureCell,
  },
  {
    field: "volts-1",
    headerName: "volts-1",
    cellRenderer: TemperatureCell,
  },
  {
    field: "volts-2",
    headerName: "volts-2",
    cellRenderer: TemperatureCell,
  },
  {
    field: "volts-3",
    headerName: "volts-3",
    cellRenderer: TemperatureCell,
  },
  {
    field: "amps-1",
    headerName: "amps-1",
    cellRenderer: TemperatureCell,
  },
  {
    field: "amps-2",
    headerName: "amps-2",
    cellRenderer: TemperatureCell,
  },
  {
    field: "amps-3",
    headerName: "amps-3",
    cellRenderer: TemperatureCell,
  },
  {
    field: "watts",
    headerName: "Watts",
    cellRenderer: TemperatureCell,
  },
  {
    field: "pf",
    headerName: "PF",
    cellRenderer: MeasureCell,
  },
  {
    field: "to",
    headerName: "TO",
    valueGetter: (params: ValueGetterParams<TSDB.TelemetryRecord>) => {
      return params.data?.to === true ? "Yes" : "No";
    },
  },
  {
    field: "tw",
    headerName: "TW",
    valueGetter: (params: ValueGetterParams<TSDB.TelemetryRecord>) => {
      return params.data?.tw === true ? "Yes" : "No";
    },
  },
  {
    field: "ty",
    headerName: "TY",
    valueGetter: (params: ValueGetterParams<TSDB.TelemetryRecord>) => {
      return params.data?.ty === true ? "Yes" : "No";
    },
  },
];
