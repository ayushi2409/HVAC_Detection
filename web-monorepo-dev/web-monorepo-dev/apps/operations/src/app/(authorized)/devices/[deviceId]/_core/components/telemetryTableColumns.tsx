"use client";

import type { ColDef } from "ag-grid-community";

import type { MeasureItem } from "@/app/(authorized)/devices/explorer/_core/service.ssr";

export type TelemetryHistoryRow = {
  time: string;
};
export function buildTelemetryHistoryColumnDefs(
  measures: MeasureItem[],
  selectedMeasureKeys: string[],
): ColDef<TelemetryHistoryRow>[] {
  const measureByKey = new Map(measures.map((m) => [m.key, m]));
  const timeCol: ColDef<TelemetryHistoryRow> = {
    field: "time",
    headerName: "Time",
    sortable: true,
    filter: true,
  };
  const measureCols: ColDef<TelemetryHistoryRow>[] = selectedMeasureKeys.map(
    (key) => {
      const measure = measureByKey.get(key);
      const headerName = measure?.key ?? key;

      return {
        field: key as keyof TelemetryHistoryRow,
        headerName,
        sortable: true,
        filter: true,
        valueFormatter: (params) => {
          if (params.value == null || params.value === "") return "-";

          const num = Number(params.value);

          if (!isNaN(num) && typeof params.value !== "boolean") {
            const hundredthsKeys = ["cop", "ampsTon"];
            const tenthsKeys = ["eer", "actualEer"];
            let decimals = 0;

            if (
              measure?.unitType === "Watts" ||
              measure?.unitType === "Amps" ||
              hundredthsKeys.includes(measure?.key ?? "")
            ) {
              decimals = 2;
            } else if (tenthsKeys.includes(measure?.key ?? "")) {
              decimals = 1;
            }

            const formatted = num.toFixed(decimals);

            if (Number(formatted) === 0) {
              return "0";
            }

            return formatted;
          }

          return String(params.value);
        },
      };
    },
  );

  return [timeCol, ...measureCols];
}
