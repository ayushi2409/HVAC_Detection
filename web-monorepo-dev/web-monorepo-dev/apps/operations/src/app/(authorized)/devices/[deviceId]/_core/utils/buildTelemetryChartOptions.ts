import type { ChartOptions } from "@nclarity/ui";
import { DateTime } from "luxon";

import type { MeasureItem } from "@/app/(authorized)/devices/explorer/_core/service.ssr";

type TelemetryRecord = Record<string, unknown> & { _time: string };

function toChartData(
  records: TelemetryRecord[],
): { _time: Date; [key: string]: unknown }[] {
  return records.map((record) => {
    const { _time, ...rest } = record;
    const timeDate =
      typeof _time === "string"
        ? DateTime.fromISO(_time).toJSDate()
        : (_time as unknown as Date);

    return { _time: timeDate, ...rest };
  });
}

function getMinValue(
  data: { _time: Date; [key: string]: unknown }[],
  keys: string[],
): number {
  let min = Infinity;

  for (const row of data) {
    for (const key of keys) {
      const v = row[key];

      if (typeof v === "number" && !Number.isNaN(v) && v < min) min = v;
    }
  }

  return min === Infinity ? 0 : min;
}

function getMeasureLabel(
  measure: MeasureItem | undefined,
  key: string,
): string {
  const m = measure as
    | { text?: string; key?: string; unit?: string }
    | undefined;
  const label = m?.text ?? m?.key ?? key;

  return m?.unit ? `${label} (${m.unit})` : label;
}

export function buildTelemetryChartOptions(
  telemetryData: TelemetryRecord[],
  selectedMeasureKeys: string[],
  measures: MeasureItem[],
  getData?: () => Promise<TelemetryRecord[]>,
  onZoom?: (start: DateTime, end: DateTime) => void,
): ChartOptions<{ _time: Date; [key: string]: unknown }> {
  const data = toChartData(telemetryData);
  const measureByKey = new Map(measures.map((m) => [m.key, m]));
  const hasNegative =
    selectedMeasureKeys.length > 0 &&
    getMinValue(data, selectedMeasureKeys) < 0;

  const series = selectedMeasureKeys.map((key) => {
    const measure = measureByKey.get(key);
    const hasData = data.some((row) => {
      const v = row[key];

      return v != null && (typeof v !== "number" || !Number.isNaN(v));
    });

    return {
      type: "line" as const,
      xKey: "_time",
      yKey: key,
      yName: getMeasureLabel(measure, key),
      visible: hasData,
      connectMissingData: true,
      interpolation: { type: "linear" as const },
      marker: { enabled: false },
    };
  });

  const timeAxis = {
    type: "time" as const,
    position: "bottom" as const,
    nice: false,
    label: {
      autoRotate: false,
      formatter: ({ value }: { value: Date }) =>
        DateTime.fromJSDate(value).toFormat("MM/dd HH:mm"),
    },
  };

  const numberAxis = {
    type: "number" as const,
    position: "left" as const,
    nice: true,
    keys: selectedMeasureKeys,
    ...(hasNegative ? {} : { min: 0 }),
    label: {
      enabled: true,
      formatter: ({ value }: { value: number }) =>
        Number.isInteger(value) ? value.toString() : value.toFixed(2),
    },
  };

  const listeners = onZoom
    ? {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        zoom: (event: any) => {
          if (event.rangeX) {
            onZoom(
              DateTime.fromJSDate(event.rangeX.start),
              DateTime.fromJSDate(event.rangeX.end),
            );
          }
        },
      }
    : undefined;

  const baseOptions = {
    series,
    axes: [timeAxis, numberAxis],
    animation: { enabled: true },
    tooltip: { enabled: true, mode: "shared" as const },
    ...(listeners ? { listeners } : {}),
  };

  if (getData) {
    return {
      ...baseOptions,
      dataSource: {
        getData: () => getData().then((records) => toChartData(records)),
      },
    };
  }

  return { ...baseOptions, data };
}
