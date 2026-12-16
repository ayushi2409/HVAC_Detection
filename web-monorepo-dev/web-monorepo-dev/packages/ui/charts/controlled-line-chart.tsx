"use client";

import {
  AgCartesianSeriesOptions,
  AgChartInstance,
  LicenseManager,
} from "ag-charts-enterprise";
import { AgCharts } from "ag-charts-react";
import { useEffect, useMemo, useRef } from "react";

import { ControlledChartSkeleton } from "./controlled-chart-skeleton";
import { useMarkVisibleSeries } from "./hooks/useMarkVisibleSeries";
import type { ChartOptions } from "./line";
import type { ChartSkeletonProps } from "./skeleton";
import { agNclarityTheme } from "./theme";

const agChartsLicenseKey = process.env.NEXT_PUBLIC_AG_CHARTS_LICENSE_KEY;

if (!agChartsLicenseKey) {
  throw new Error(
    "AG Charts license key is not set in environment variable NEXT_PUBLIC_AG_CHARTS_LICENSE_KEY",
  );
}

LicenseManager.setLicenseKey(agChartsLicenseKey);

const DEFAULT_CHART_HEIGHT = 170;

type ControlledLineChartProps<T> = Omit<
  ChartSkeletonProps,
  "onDownload" | "children"
> & {
  options: ChartOptions<T>;
  visibleSeries: string[];
  chartHeight?: number;
  onChartDownload?: (chart: AgChartInstance) => void;
};

export function ControlledLineChart<T>({
  options,
  visibleSeries,
  title,
  TimeSelector,
  chartHeight = DEFAULT_CHART_HEIGHT,
  onChartDownload,
}: ControlledLineChartProps<T>) {
  const chartRef = useRef<AgChartInstance>(null);
  const skipInitialDeltaRef = useRef(true);

  const series = useMarkVisibleSeries({
    series: options.series,
    visibleItems: visibleSeries,
  });

  const chartOptions = useMemo(
    () => ({
      ...options,
      tooltip: {
        ...options.tooltip,
        mode: "shared" as const,
      },
      series: series as AgCartesianSeriesOptions<T>[],
      theme: agNclarityTheme,
      zoom: {
        ...options.zoom,
        enabled: true,
        enableSelecting: true,
        enableScrolling: false,
      },
      contextMenu: onChartDownload
        ? {
            enabled: true,
            items: [
              {
                label: "Download",
                action: () => {
                  if (chartRef.current) {
                    onChartDownload(chartRef.current);
                  }
                },
              },
            ],
          }
        : options.contextMenu,
    }),
    [options, series, onChartDownload],
  );

  useEffect(() => {
    if (!chartRef.current || !series) {
      return;
    }

    if (skipInitialDeltaRef.current) {
      skipInitialDeltaRef.current = false;

      return;
    }

    void chartRef.current.updateDelta({
      series: series as AgCartesianSeriesOptions<T>[],
    });
    // series is derived from options.series and visibleSeries on each render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.series, visibleSeries]);

  return (
    <ControlledChartSkeleton
      title={title}
      TimeSelector={TimeSelector}
      onDownload={() => {
        const chart = chartRef.current;

        if (!chart) {
          return;
        }

        if (onChartDownload) {
          onChartDownload(chart);

          return;
        }

        chart.download({
          fileFormat: "image/png",
        });
      }}
    >
      <AgCharts
        ref={chartRef}
        className="w-full"
        style={{ height: `${chartHeight}px` }}
        options={chartOptions}
      />
    </ControlledChartSkeleton>
  );
}
