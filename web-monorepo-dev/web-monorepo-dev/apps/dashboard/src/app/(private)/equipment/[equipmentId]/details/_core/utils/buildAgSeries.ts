import type { SeriesOptions } from "@nclarity/ui";
import { TSDB } from "@nclarityai/contracts";
import { DateTime } from "luxon";

import EQUIPMENT from "@/constants/equipment";
import { ChartDeltaItem, ChartItem } from "../factory";

export type AgChartData = Omit<
  TSDB.TelemetryRecord,
  "callForCool" | "callForHeat" | "_time" | "pc"
> & {
  __tz: string;
  _time: Date;
  noCall: boolean | null;
  callForCool: boolean | null;
  callForHeat: boolean | null;
  pc: boolean | null;
  id?: string;

  thermostat_spaceTemp?: number | null;
  thermostat_humidity?: number | null;
};

/**
 * Convert a telemetry record into the AgCharts data format.
 *
 * @param record            Telemetry record that includes boolean call states.
 * @param buildingTimezone  Time zone string of the building, or null to default to UTC.
 *
 * @returns AgChartData object with:
 *          - Converted _time as a native Date object
 *          - Added __tz for timezone tracking
 *          - callForCool, callForHeat, noCall mapped to numeric 30 or null (for chart plotting)
 */
export function toAgChartData(
  record: TSDB.TelemetryRecord & {
    noCall: boolean;
  },
  buildingTimezone?: string | null,
): Omit<
  TSDB.TelemetryRecord,
  "callForCool" | "callForHeat" | "_time" | "pc"
> & {
  callForCool: boolean;
  callForHeat: boolean;
  noCall: boolean;
  pc: boolean;
  __tz: string;
  _time: Date;
} {
  const { spaceTemp, humidity, ...rest } = record as TSDB.TelemetryRecord & {
    spaceTemp?: number;
    humidity?: number;
  };

  return {
    ...rest,
    __tz: buildingTimezone ?? "utc",
    _time: DateTime.fromISO(record._time).toJSDate(),
    callForCool: !!record.callForCool,
    callForHeat: !!record.callForHeat,
    noCall: !!record.noCall,
    pc: !!record.pc,
  };
}

/**
 * Build a predefined set of AgCharts area series for HVAC call states:
 *  - callForCool
 *  - callForHeat
 *  - noCall
 *
 * Each series is stacked and uses equipment-specific colors and labels.
 *
 * @returns Array of AgCartesianSeriesOptions ready to plug into AgCharts.
 */
export function buildCallSeries(isChiller = false) {
  const callSeries = ["callForCool", "noCall"];

  if (isChiller) {
    callSeries.push("pc");
  } else {
    callSeries.push("callForHeat");
  }

  return callSeries.map((key) => {
    const series: SeriesOptions<AgChartData> = {
      type: "area",
      xKey: "_time",
      yKey: key as keyof AgChartData,
      stacked: false,
      stroke:
        EQUIPMENT.callCycleColor[key as keyof typeof EQUIPMENT.callCycleColor],
      yName:
        EQUIPMENT.callCycleLabel[key as keyof typeof EQUIPMENT.callCycleLabel],
      fill: EQUIPMENT.callCycleColor[
        key as keyof typeof EQUIPMENT.callCycleColor
      ],
      fillOpacity: 0.3,
      interpolation: {
        type: "linear",
      },
      tooltip: {
        enabled: false,
      },
      highlight: {
        enabled: false,
      },
      marker: {
        enabled: true,
        shape: "circle",
        fill: EQUIPMENT.callCycleColor[
          key as keyof typeof EQUIPMENT.callCycleColor
        ],
        fillOpacity: 0.5,
        stroke: "none",
      },
      label: {
        enabled: false,
      },
    };

    return series;
  });
}

/**
 * Dynamically create AgCharts line series for each telemetry measure.
 *
 * @param chartMeasureKeys Array of measure keys to plot (e.g. temperature, pressure).
 * @param chartItems       Array of ChartItem objects containing labels and colors.
 *
 * @returns Array of AgCartesianSeriesOptions (line series) filtered to keys that
 *          have a matching ChartItem configuration.
 *
 * Each series:
 *   - Uses a linear interpolation
 *   - Connects missing data points
 *   - Hides point markers for a cleaner look
 */

function parseXToDateTime(x: unknown) {
  if (x == null) return null;
  if (typeof x === "number") return DateTime.fromMillis(x, { zone: "utc" });
  if (x instanceof Date) return DateTime.fromJSDate(x, { zone: "utc" });

  return DateTime.fromISO(String(x), { zone: "utc" });
}
export function buildMeasureSeries(
  chartMeasureKeys: string[],
  chartItems: (ChartItem | ChartDeltaItem)[],
  buildingTimezone?: string | null,
) {
  return chartMeasureKeys
    .map((itemKey) => {
      const item = chartItems.find((item) => item.value === itemKey);

      if (item?.value === itemKey) {
        const series: SeriesOptions<AgChartData> = {
          type: "line",
          xKey: "_time",
          yKey: itemKey as keyof AgChartData,
          yName: item.label,
          stroke: item.color,
          connectMissingData: true,
          interpolation: {
            type: "linear",
          },
          marker: {
            enabled: false,
          },
          nodeClickRange: "nearest",
          tooltip: {
            enabled: true,
            interaction: {
              enabled: true,
            },
            renderer: ({ datum, xKey }) => {
              const xVal = datum ? datum[xKey ?? "_time"] : undefined;
              const dt = parseXToDateTime(xVal);
              const heading = dt ? dt.toBuildingTime(buildingTimezone) : "";

              return {
                heading,
              };
            },
          },
        };

        return series;
      }
    })
    .filter(Boolean) as SeriesOptions<AgChartData>[];
}

export function buildThermostatSeries(
  chartMeasureKeys: string[],
  chartItems: (ChartItem | ChartDeltaItem)[],
  buildingTimezone?: string | null,
) {
  return chartMeasureKeys
    .map((itemKey) => {
      const item = chartItems.find((item) => item.value === itemKey);

      if (item?.value === itemKey) {
        const series: SeriesOptions<AgChartData> = {
          type: "line",
          xKey: "_time",
          yKey: itemKey as keyof AgChartData,
          yName: item.label,
          stroke: item.color,
          connectMissingData: false,
          interpolation: {
            type: "linear",
          },
          marker: {
            enabled: false,
          },
          nodeClickRange: "nearest",
          tooltip: {
            enabled: true,
            interaction: {
              enabled: true,
            },
            renderer: ({ datum, xKey }) => {
              const xVal = datum ? datum[xKey ?? "_time"] : undefined;
              const dt = parseXToDateTime(xVal);
              const heading = dt ? dt.toBuildingTime(buildingTimezone) : "";

              return {
                heading,
              };
            },
          },
        };

        return series;
      }
    })
    .filter(Boolean) as SeriesOptions<AgChartData>[];
}
