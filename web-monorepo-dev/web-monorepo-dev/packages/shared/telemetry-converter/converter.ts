import type { ChartMapping, TSDB } from "@nclarityai/contracts";

import { math } from "./math-config";

export type MeasureMeta = ChartMapping[keyof ChartMapping];
export type TelemetryRecord = TSDB.TelemetryRecord;

type UnitConverter = (
  raw: number,
  meta: MeasureMeta,
  fieldKey: string,
) => number;

/**
 * Measure key prefixes that represent temperature deltas (not absolute temps).
 * - LLCSubCooling: liquid line subcool (Δ°C)
 * - SLCSuperHeat: suction line superheat (Δ°C)
 */
const DELTA_TEMPERATURE_PREFIXES = ["LLCSubCooling", "SLCSuperHeat"];

function isDeltaTemperatureKey(fieldKey: string): boolean {
  const baseKey = fieldKey.split("-")[0];

  return DELTA_TEMPERATURE_PREFIXES.some((prefix) => baseKey === prefix);
}

function convertTemperature(
  raw: number,
  _meta: MeasureMeta,
  fieldKey: string,
): number {
  if (isDeltaTemperatureKey(fieldKey)) {
    return math.unit(raw, "deltaDegC").toNumber("deltaDegF");
  }

  return math.unit(raw, "degC").toNumber("degF");
}

const converters: Record<string, UnitConverter> = {
  temperature: convertTemperature,
};

/**
 * Register (or override) a converter for a given unitType.
 * Only temperature is built-in; call this to add pressure, airflow, etc.
 */
export function registerConverter(unitType: string, fn: UnitConverter): void {
  converters[unitType] = fn;
}

function toFiniteNumber(raw: unknown): number {
  if (typeof raw === "number") return raw;

  if (raw && typeof raw === "object" && "value" in raw) {
    const candidate = Number((raw as { value: unknown }).value);

    if (Number.isFinite(candidate)) return candidate;
  }

  return NaN;
}

/**
 * Converts a single raw telemetry value using mathjs for precision.
 * Returns the original value unchanged if the measure does not require conversion.
 */
export function convertValue(
  raw: number,
  measure: MeasureMeta,
  fieldKey: string,
): number {
  const numericRaw = toFiniteNumber(raw);

  if (!measure.convert || !measure.unitType) return numericRaw;

  const converter = converters[measure.unitType];

  if (!converter) return numericRaw;

  return converter(numericRaw, measure, fieldKey);
}

/**
 * Resolves a measure for a telemetry field key.
 * Tries an exact match first, then falls back to the base key before
 * the circuit suffix (e.g. "LLCSatTemp-1" → "LLCSatTemp").
 */
function resolveMeasure(
  fieldKey: string,
  measureByKey: Map<string, MeasureMeta>,
): MeasureMeta | undefined {
  const exact = measureByKey.get(fieldKey);

  if (exact) return exact;

  const dashIndex = fieldKey.lastIndexOf("-");

  if (dashIndex > 0) {
    return measureByKey.get(fieldKey.slice(0, dashIndex));
  }

  return undefined;
}

/**
 * Converts all convertible fields in a telemetry record (e.g. °C → °F).
 * Only fields whose measure has `convert: true` and a registered unitType are changed.
 */
export function convertTelemetryRecord(
  record: TelemetryRecord,
  measureByKey: Map<string, MeasureMeta>,
): TelemetryRecord {
  const result = { ...record };

  for (const fieldKey of Object.keys(record) as (keyof TelemetryRecord)[]) {
    const value = record[fieldKey];
    const measure = resolveMeasure(fieldKey, measureByKey);

    if (value === null || value === undefined) continue;
    if (!measure?.convert || !measure?.unitType) continue;

    const rawNumber = Number(value);

    if (Number.isNaN(rawNumber)) continue;

    (result as Record<keyof TelemetryRecord, unknown>)[fieldKey] = convertValue(
      rawNumber,
      measure,
      fieldKey,
    );
  }

  return result;
}
