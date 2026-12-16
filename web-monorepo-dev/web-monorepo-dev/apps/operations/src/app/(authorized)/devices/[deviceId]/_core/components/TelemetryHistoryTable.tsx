"use client";

import { convertTelemetryRecord, type TelemetryRecord } from "@nclarity/shared";
import { AgTable } from "@nclarity/ui";
import type { GridReadyEvent } from "ag-grid-community";
import { useCallback, useMemo } from "react";

import type { MeasureItem } from "@/app/(authorized)/devices/explorer/_core/service.ssr";
import { useTelemetryHistoryQuery } from "../queries/useTelemetryHistoryQuery";
import { useTelemetryStore } from "../store/telemetry";
import { TelemetryEmptyState } from "./TelemetryEmptyState";
import {
  buildTelemetryHistoryColumnDefs,
  type TelemetryHistoryRow,
} from "./telemetryTableColumns";

type TelemetryHistoryTableProps = {
  deviceId: string;
  telemetryMeasures?: MeasureItem[];
};

export function TelemetryHistoryTable({
  deviceId,
  telemetryMeasures = [],
}: TelemetryHistoryTableProps) {
  const selectedMeasureKeys = useTelemetryStore((s) => s.selectedMeasureIds);
  const setTelemetryHistoryGridApi = useTelemetryStore(
    (s) => s.setTelemetryHistoryGridApi,
  );

  const onGridReady = useCallback(
    (event: GridReadyEvent<TelemetryHistoryRow>) => {
      setTelemetryHistoryGridApi(event.api);
    },
    [setTelemetryHistoryGridApi],
  );

  const columnDefs = useMemo(
    () =>
      buildTelemetryHistoryColumnDefs(telemetryMeasures, selectedMeasureKeys),
    [telemetryMeasures, selectedMeasureKeys],
  );

  const measureByKey = useMemo(
    () => new Map(telemetryMeasures.map((m) => [m.key, m])),
    [telemetryMeasures],
  );

  const { data: telemetryData, isLoading } = useTelemetryHistoryQuery(
    deviceId,
    selectedMeasureKeys,
  );

  const tableData = useMemo((): TelemetryHistoryRow[] => {
    if (!telemetryData) return [];

    return telemetryData.map((record: TelemetryRecord) => {
      const converted = convertTelemetryRecord(record, measureByKey);

      return {
        ...converted,
        time: converted._time ?? "",
      } as TelemetryHistoryRow;
    });
  }, [telemetryData, measureByKey]);

  if (selectedMeasureKeys.length === 0) {
    return <TelemetryEmptyState view="table" />;
  }

  return (
    <div className="flex w-full overflow-hidden rounded-lg border border-gray-200">
      <div className="h-[calc(100vh-300px)] min-w-0 flex-1 overflow-y-auto">
        <AgTable<TelemetryHistoryRow>
          tableKey={`telemetry-history-${deviceId}`}
          columnDefs={columnDefs}
          rowData={tableData}
          loading={isLoading}
          autoSizeStrategy={{ type: "fitCellContents" }}
          defaultColDef={{
            valueFormatter: (params) => {
              if (params.value == null || params.value === "") return "-";

              return String(params.value);
            },
          }}
          onGridReady={onGridReady}
        />
      </div>
    </div>
  );
}
