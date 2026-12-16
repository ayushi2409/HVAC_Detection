"use client";

import {
  LicenseManager,
  type AgCartesianChartOptions,
} from "ag-charts-enterprise";
import { AgCharts } from "ag-charts-react";
import { useMemo } from "react";

import { agNclarityTheme } from "./theme";

const agChartsLicenseKey = process.env.NEXT_PUBLIC_AG_CHARTS_LICENSE_KEY;

if (agChartsLicenseKey) {
  LicenseManager.setLicenseKey(agChartsLicenseKey);
}

const CHART_HEIGHT = 500;

type SimpleLineChartProps<T> = {
  options: AgCartesianChartOptions<T>;
  loading?: boolean;
};

export function LineChartSimplified<T>({
  options,
  loading = false,
}: SimpleLineChartProps<T>) {
  const mergedOptions = useMemo(
    () => ({
      ...options,
      theme: agNclarityTheme,
      tooltip: { ...options.tooltip, mode: "shared" as const },
      legend: {
        ...options.legend,
        maxHeight: 2000,
        maxWidth: 20000,
      },
      zoom: {
        ...options.zoom,
        enabled: true,
        enableSelecting: true,
        enableScrolling: false,
      },
      loading,
    }),
    [options, loading],
  );

  return (
    <AgCharts
      className="w-full"
      style={{ minHeight: `${CHART_HEIGHT}px` }}
      options={mergedOptions as AgCartesianChartOptions<T>}
    />
  );
}
