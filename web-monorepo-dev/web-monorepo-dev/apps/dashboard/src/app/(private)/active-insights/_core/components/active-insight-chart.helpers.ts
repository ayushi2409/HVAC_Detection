import { determineBucket } from "@nclarity/shared";
import { CrossLineOptions } from "@nclarity/ui";
import { DateTime } from "luxon";

export enum InsightChartType {
  Vapor = "vapor",
  RefrigerantCycle = "refrigerantCycle",
  WaterLoop = "waterLoop",
  Air = "air",
  Electric = "electric",
  KeyMetrics = "keyMetrics",
}

export const CALL_KEYS = ["callForCool", "callForHeat", "noCall", "pc"];

export const TOTAL_AMPS_KEY = "totalAmps";

export function buildDefaultSelectedCircuitsSet(): Set<number> {
  return new Set([1]);
}

export function getSeriesCircuit(yKey: string): number | null {
  const circuitMatch = yKey.match(/-(\d+)$/);

  if (!circuitMatch) {
    return null;
  }

  return Number(circuitMatch[1]);
}

/**
 * Shared empty set used for vapor charts.
 * Vapor series with a circuit suffix (e.g. llpc-1, spc-2) are intentionally
 * circuit-dependent; only keys without a suffix bypass circuit filtering via
 * getSeriesCircuit(). Do not mutate this set.
 */
export const EMPTY_CIRCUIT_INDEPENDENT_KEYS: ReadonlySet<string> = new Set();

export function isSeriesInSelectedCircuits(
  yKey: string,
  selectedCircuits: ReadonlySet<number>,
  circuitIndependentKeys: ReadonlySet<string>,
): boolean {
  if (circuitIndependentKeys.has(yKey)) {
    return true;
  }

  const circuit = getSeriesCircuit(yKey);

  if (circuit === null) {
    return true;
  }

  return selectedCircuits.has(circuit);
}

export function remapDefaultSeriesToCircuit(
  defaultSeries: readonly string[],
  circuit: number,
): string[] {
  return defaultSeries.map((key) => {
    const match = key.match(/^(.+)-(\d+)$/);

    if (!match) {
      return key;
    }

    return `${match[1]}-${circuit}`;
  });
}

export function resolveDefaultVisibleSeriesForCircuits(
  defaultSeries: readonly string[],
  selectedCircuits: ReadonlySet<number>,
): string[] {
  const resolved = new Set<string>();

  for (const circuit of selectedCircuits) {
    for (const key of remapDefaultSeriesToCircuit(defaultSeries, circuit)) {
      resolved.add(key);
    }
  }

  return [...resolved];
}

export function calculateTimeWindow(occurredAtMs: number, timezone: string) {
  const occurredAt = DateTime.fromMillis(occurredAtMs, { zone: timezone });
  const from = occurredAt.minus({ minutes: 30 });
  const to = occurredAt.plus({ minutes: 30 });
  const diff = to.diff(from, ["days", "hours"]);
  const { bucket } = determineBucket({
    hours: parseInt(diff.hours.toFixed(2)),
    days: diff.days,
  });

  return { from, to, bucket };
}

export function buildInsightTimeCrossLines(params: {
  from: DateTime;
  occurredAtMs: number;
  timezone: string;
  to: DateTime;
}): CrossLineOptions[] {
  const occurredAt = DateTime.fromMillis(params.occurredAtMs, {
    zone: params.timezone,
  });

  const createCrossLine = (
    value: Date,
    text: string,
    isCenter = false,
  ): CrossLineOptions =>
    ({
      type: "line",
      value,
      stroke: isCenter ? "#111827" : "#9CA3AF",
      strokeWidth: isCenter ? 2 : 1,
      lineDash: isCenter ? [6, 4] : [3, 4],
      label: {
        enabled: true,
        text,
        position: "top",
      },
    } as CrossLineOptions);

  return [
    createCrossLine(params.from.toJSDate(), "-30m"),
    createCrossLine(occurredAt.toJSDate(), "Occurred", true),
    createCrossLine(params.to.toJSDate(), "+30m"),
  ];
}
