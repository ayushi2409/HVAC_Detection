"use client";

import {
  ChartOptions,
  CrossLineOptions,
  LineChart,
  SeriesOptions,
} from "@nclarity/ui";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";
import { useQuery } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { useCallback, useMemo } from "react";

import { TimeSelector } from "./components/time-selector";
import { ShiftChartButton } from "./components/time-shifter";
import {
  determineBucket,
  setDates,
  shiftTimeRange,
  useTimeSelectorStore,
} from "./core/store";

export type IntegratedChartProps<T> = {
  title: string;
  series: SeriesOptions<T>[];
  seriesKeys: string[];
  callKeys?: string[];
  dataGetter: (params: {
    from: DateTime;
    to: DateTime;
    bucket: string;
  }) => Promise<T[]>;
  defaultVisibleSeries: string[];
  visibilityStorageKey: string;
  crossLinesBuilder: (data: T[]) => CrossLineOptions[];
  timezone?: string | null;
  onCreateTaskFromPoint?: (datum: T) => void;
  onCreateTaskBlocked?: () => void;
};

const RAW_TELEMETRY_BUCKET = "devices_telemetry";

export function IntegratedChart<T>(props: IntegratedChartProps<T>) {
  const {
    title,
    series,
    seriesKeys,
    callKeys,
    dataGetter,
    defaultVisibleSeries,
    visibilityStorageKey,
    timezone,
    crossLinesBuilder,
    onCreateTaskFromPoint,
    onCreateTaskBlocked,
  } = props;
  const { startDate, endDate } = useTimeSelectorStore();
  const dates = {
    start: startDate,
    end: endDate,
    bucket: determineBucket(endDate.diff(startDate, ["days", "hours"])).bucket,
  };
  const handleCreateTaskFromPoint = onCreateTaskFromPoint
    ? (datum: T) => {
        if (dates.bucket !== RAW_TELEMETRY_BUCKET) {
          onCreateTaskBlocked?.();

          return;
        }

        onCreateTaskFromPoint(datum);
      }
    : undefined;
  const query = useQuery({
    queryKey: ["chart", title, dates.start.toISO(), dates.end.toISO()],
    queryFn: () =>
      dataGetter({
        from: dates.start,
        to: dates.end,
        bucket: dates.bucket,
      }),
  });

  const chartOptions = useMemo(
    () =>
      ({
        data: query.data ?? [],
        series,
        axes: [
          {
            type: "time",
            position: "bottom",
            nice: false,
            min: startDate.toJSDate(),
            max: endDate.toJSDate(),
            crosshair: {
              enabled: false,
            },
            crossLines: query.data ? crossLinesBuilder(query.data) : [],
            label: {
              autoRotate: false,
              formatter: ({ value }: { value: Date }) =>
                DateTime.fromJSDate(value).toBuildingTime(timezone),
            },
          },
          {
            type: "number",
            position: "left",
            nice: true,
            keys: seriesKeys.concat(callKeys ?? []),
            label: {
              enabled: true,
              formatter: ({ value }: { value: number }) =>
                Number.isInteger(value) ? value.toString() : value.toFixed(2),
            },
          },
        ],
        animation: {
          enabled: true,
        },
        listeners: {
          zoom: (event: {
            type: "zoom";
            rangeX: { start: Date; end: Date };
          }) => {
            setDates(
              DateTime.fromJSDate(event.rangeX.start),
              DateTime.fromJSDate(event.rangeX.end),
            );
          },
        },
        dataSource: {
          getData: () => {
            return new Promise((resolve) => {
              if (query.data && query.isSuccess) {
                resolve(query.data);
              }
            });
          },
        },
        tooltip: {
          enabled: true,
          mode: "shared",
          pagination: true,
        },
        zoom: {
          enabled: true,
          buttons: {
            enabled: false,
          },
        },
        padding: {
          left: 0,
          right: 0,
        },
      } as ChartOptions<T>),
    [
      series,
      seriesKeys,
      timezone,
      query.data,
      startDate,
      endDate,
      query.isSuccess,
      crossLinesBuilder,
      callKeys,
    ],
  );
  const handleShiftTimeRequest = useCallback(
    (direction: "backward" | "forward") => {
      const { newEndDate, newStartDate } = shiftTimeRange(
        startDate,
        endDate,
        direction,
      );

      setDates(newStartDate, newEndDate);
    },
    [startDate, endDate],
  );

  return (
    <div className="my-6 grid min-w-0 grid-cols-[auto_1fr_auto] items-stretch gap-4 rounded-md border border-solid border-gray-50 bg-white shadow-md">
      <ShiftChartButton
        className="h-full justify-self-start"
        onClick={() => handleShiftTimeRequest("backward")}
      >
        <ChevronLeftIcon className="text-brand h-4 w-4" />
      </ShiftChartButton>

      <div className="w-full min-w-0 overflow-hidden">
        <LineChart
          key={`${startDate.toISO()}-${endDate.toISO()}`}
          options={chartOptions as ChartOptions<T>}
          defaultVisibleSeries={defaultVisibleSeries}
          visibilityStorageKey={visibilityStorageKey}
          title={title}
          onCreateTaskFromPoint={handleCreateTaskFromPoint}
        >
          <TimeSelector timezone={timezone} />
        </LineChart>
      </div>

      <ShiftChartButton
        className="h-full justify-self-end"
        disabled={endDate.diff(DateTime.now(), "minutes").minutes > -10}
        onClick={() => handleShiftTimeRequest("forward")}
      >
        <ChevronRightIcon className="h-4 w-4" />
      </ShiftChartButton>
    </div>
  );
}
