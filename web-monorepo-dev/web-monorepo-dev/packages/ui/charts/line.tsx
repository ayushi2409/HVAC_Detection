"use client";

import {
  AgCartesianChartOptions,
  AgCartesianCrossLineOptions,
  AgCartesianSeriesOptions,
  AgChartInstance,
  AgChartLegendClickEvent,
  AgNodeContextMenuActionEvent,
  LicenseManager,
} from "ag-charts-enterprise";
import { AgCharts } from "ag-charts-react";
import clsx from "clsx";
import { HTMLAttributes, useId, useMemo, useRef, useState } from "react";

import { useMarkVisibleSeries } from "./hooks/useMarkVisibleSeries";
import { useSeriesVisibility } from "./hooks/useSeriesVisibility";
import { ChartTable } from "./shared-table";
import { ChartSkeleton, ChartSkeletonProps } from "./skeleton";
import { agNclarityTheme } from "./theme";

const agChartsLicenseKey = process.env.NEXT_PUBLIC_AG_CHARTS_LICENSE_KEY;

if (!agChartsLicenseKey) {
  throw new Error(
    "AG Charts license key is not set in environment variable NEXT_PUBLIC_AG_CHARTS_LICENSE_KEY",
  );
}

LicenseManager.setLicenseKey(agChartsLicenseKey);

type SeriesOptions<T> = AgCartesianSeriesOptions<T>;
type ChartOptions<T> = AgCartesianChartOptions<T>;
type TableRecord = Record<string, number | string | boolean | null>;
type CrossLineOptions = AgCartesianCrossLineOptions;

type BaseChartProps<T> = HTMLAttributes<HTMLDivElement> &
  Omit<
    ChartSkeletonProps,
    "onDownload" | "onShowTable" | "onFullScreen" | "TimeSelector"
  > & {
    options: ChartOptions<T>;
    defaultVisibleSeries: string[];
    visibilityStorageKey?: string;
    onCreateTaskFromPoint?: (datum: T) => void;
  };

function extractTableData(data: TableRecord[]) {
  if (!data?.[0]) {
    return [];
  }

  const firstRecord = data[0];
  const timeColumn = firstRecord._time;

  if (!timeColumn) {
    throw new Error(
      "No time column found, the charts data must have a _time column",
    );
  }

  return data as TableRecord[];
}

export function LineChart<T>(props: BaseChartProps<T>) {
  const {
    options,
    title,
    children,
    defaultVisibleSeries = [],
    visibilityStorageKey,
    onCreateTaskFromPoint,
    ...otherProps
  } = props;
  const [showTable, setShowTable] = useState(false);
  const chartRef = useRef<AgChartInstance>(null);
  const id = useId();

  const { visibleItems, setVisibility } = useSeriesVisibility({
    storageKey: visibilityStorageKey ?? `${title}-${id}-visibility`,
    defaultVisibleValues: defaultVisibleSeries,
  });
  const [isFullScreen, setIsFullScreen] = useState(false);
  const series = useMarkVisibleSeries<T>({
    series: options.series,
    visibleItems,
  });
  const tableRecords = useMemo(
    () => extractTableData(options?.data as TableRecord[]),
    [options],
  );

  const totalHeight = useMemo(() => {
    const baseChartHeight = 300; // your fixed chart area
    const legendsPerRow = 6;
    const legendRowHeight = 18; // each legend row approx height
    const legendRowGap = 8; // small padding between legend and chart

    const rowCount = Math.ceil((series?.length || 0) / legendsPerRow);
    const legendHeight = rowCount * legendRowHeight;

    return baseChartHeight + legendHeight + legendRowGap;
  }, [series?.length]);

  return (
    <div
      className={clsx(
        "flex w-full min-w-0 max-w-full flex-col gap-4 overflow-hidden",
        isFullScreen && "h-full",
      )}
    >
      <ChartSkeleton
        {...otherProps}
        title={title}
        TimeSelector={children}
        onShowTable={() => setShowTable(!showTable)}
        onDownload={() =>
          chartRef.current?.download({
            fileFormat: "image/png",
          })
        }
        onFullScreen={(open) => {
          setIsFullScreen(open);

          if (showTable) {
            setShowTable(false);
          }
        }}
      >
        <AgCharts
          ref={chartRef}
          className="w-full"
          style={{ height: `${totalHeight}px` }}
          options={{
            ...options,
            // sync: {
            //   enabled: true,
            //   axes: "x",
            //   zoom: true,
            // },
            tooltip: {
              ...options.tooltip,
              mode: "shared",
            },
            series: series as AgCartesianSeriesOptions<T>[],
            legend: {
              ...options.legend,
              listeners: {
                ...options.legend?.listeners,
                legendItemClick: (event: AgChartLegendClickEvent) => {
                  setVisibility(event.itemId);
                },
              },
              maxHeight: 300,
            },
            theme: agNclarityTheme,
            zoom: {
              ...options.zoom,
              enabled: true,
              enableSelecting: true,
              enableScrolling: false,
            },
            contextMenu: onCreateTaskFromPoint
              ? {
                  items: [
                    "defaults",
                    "separator",
                    {
                      label: "Create Task from here",
                      showOn: "series-node",
                      action: (event: AgNodeContextMenuActionEvent<T>) =>
                        onCreateTaskFromPoint(event.datum),
                    },
                  ],
                }
              : options.contextMenu,
          }}
        />
      </ChartSkeleton>
      {showTable ? <ChartTable data={tableRecords as TableRecord[]} /> : null}
    </div>
  );
}

export type { ChartOptions, CrossLineOptions, SeriesOptions };
