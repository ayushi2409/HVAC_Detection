import {
  flux,
  fluxDateTime,
  fluxExpression,
} from "@influxdata/influxdb-client";
import { ChartMeasuresKeys } from "@nclarityai/contracts";
import { DateTime } from "luxon";

const SUCTION_LINE_MEASURES: ChartMeasuresKeys[] = [
  "sltc-1",
  "spc-1",
  "SLCSuperHeat-1",
  "radb-1",
  "oadb-1",
  "targetSuctionPressureLow" as ChartMeasuresKeys,
  "targetSuctionPressureHigh" as ChartMeasuresKeys,
];

const LIQUID_LINE_MEASURES: ChartMeasuresKeys[] = [
  "llpc-1",
  "lltc-1",
  "LLCSubCooling-1",
  "oadb-1",
  "targetLiquidPressureHigh" as ChartMeasuresKeys,
  "targetLiquidPressureLow" as ChartMeasuresKeys,
];

const AIR_SIDE_MEASURES: ChartMeasuresKeys[] = [
  "estAirflow",
  "oadb-1",
  "sadb-1",
  "oarh-1",
  "sarh-1",
  "radb-1",
  "rarh-1",
];

export function getSuctionLineGaugesQuery(params: {
  equipmentId: string;
  selectedCircuit: number;
  from?: string;
  to?: string;
}): string {
  const measuresFilter = SUCTION_LINE_MEASURES.map(
    (m) =>
      `r._field == "${getBoundedCircuitMeasure(m, params.selectedCircuit)}"`,
  ).join(" or ");

  const query = flux`
    from(bucket: "devices_telemetry")
      |> range(start: ${fluxDateTime(
        params.from ?? DateTime.now().toUTC().minus({ days: 1 }).toISO(),
      )}, stop: ${fluxDateTime(params.to ?? DateTime.now().toUTC().toISO())})
      |> filter(fn: (r) => r._measurement == "telemetry")
      |> filter(fn: (r) => r.equipmentId == ${params.equipmentId})
      |> filter(fn: (r) => ${fluxExpression(measuresFilter)})
      |> group(columns: ["equipmentId"])
      |> pivot(rowKey:["_time"], columnKey: ["_field"], valueColumn: "_value")
      |> sort(columns:["_time"])
      |> last(column: "_time")
  `;

  return query.toString();
}

function getBoundedCircuitMeasure(measure: string, selectedCircuit: number) {
  if (measure.includes("-")) {
    return measure.replace(/-\d+/, `-${selectedCircuit}`);
  }

  return measure;
}

export function getLiquidLineGaugesQuery(params: {
  equipmentId: string;
  selectedCircuit: number;
}): string {
  const measuresFilter = LIQUID_LINE_MEASURES.map(
    (m) =>
      `r._field == "${getBoundedCircuitMeasure(m, params.selectedCircuit)}"`,
  ).join(" or ");

  const query = flux`
    from(bucket: "devices_telemetry")
      |> range(start: -1d)
      |> filter(fn: (r) => r._measurement == "telemetry")
      |> filter(fn: (r) => r.equipmentId == ${params.equipmentId})
      |> filter(fn: (r) => ${fluxExpression(measuresFilter)})
      |> group(columns: ["equipmentId"])
      |> pivot(rowKey:["_time"], columnKey: ["_field"], valueColumn: "_value")
      |> sort(columns:["_time"])
      |> last(column: "_time")
  `;

  return query.toString();
}

export function getAirSideGaugesQuery(params: { equipmentId: string }): string {
  const measuresFilter = AIR_SIDE_MEASURES.map(
    (m) => `r._field == "${m}"`,
  ).join(" or ");

  const query = flux`
    from(bucket: "devices_telemetry")
      |> range(start: -1d)
      |> filter(fn: (r) => r._measurement == "telemetry")
      |> filter(fn: (r) => r.equipmentId == ${params.equipmentId})
      |> filter(fn: (r) => ${fluxExpression(measuresFilter)})
      |> group(columns: ["equipmentId"])
      |> pivot(rowKey:["_time"], columnKey: ["_field"], valueColumn: "_value")
      |> sort(columns:["_time"])
      |> last(column: "_time")
  `;

  return query.toString();
}

export function getVaporChartFluxQuery(params: {
  measures: string[];
  equipmentId: string;
  from: DateTime;
  to: DateTime;
  bucket: string;
}) {
  const measuresFilter = params.measures
    .map((m) => `r._field == "${m}"`)
    .join(" or ");

  const query = flux`
    from(bucket: ${params.bucket})
      |> range(start: ${fluxDateTime(
        params.from.toUTC().toISO(),
      )}, stop: ${fluxDateTime(params.to.toUTC().toISO())})
      |> filter(fn: (r) => r._measurement == "telemetry")
      |> filter(fn: (r) => r.equipmentId == ${params.equipmentId})
      |> filter(fn: (r) => ${fluxExpression(measuresFilter)})
      |> pivot(columnKey: ["_field"], rowKey: ["_time"], valueColumn: "_value")
      |> map(fn: (r) => ({ r with noCall: if not r.callForCool and not r.callForHeat then true else false}))
      |> sort(columns: ["_time"], desc: false)
  `;

  return query.toString();
}

export function getRefrigerantCycleChartFluxQuery(params: {
  measures: string[];
  equipmentId: string;
  from: DateTime;
  to: DateTime;
  bucket: string;
}) {
  const measuresFilter = params.measures
    .map((m) => `r._field == "${m}"`)
    .join(" or ");

  const query = flux`
    from(bucket: ${params.bucket})
      |> range(start: ${fluxDateTime(
        params.from.toUTC().toISO(),
      )}, stop: ${fluxDateTime(params.to.toUTC().toISO())})
      |> filter(fn: (r) => r._measurement == "telemetry")
      |> filter(fn: (r) => r.equipmentId == ${params.equipmentId})
      |> filter(fn: (r) => ${fluxExpression(measuresFilter)})
      |> group(columns: ["_field"])
      |> pivot(columnKey: ["_field"], rowKey: ["_time"], valueColumn: "_value")
      |> map(fn: (r) => ({ r with noCall: if not r.callForCool and not r.callForHeat then true else false}))
      |> sort(columns: ["_time"], desc: false)
  `;

  return query.toString();
}

// todo: fix this query to get all noCall Status

export function getTelemetryAirQuery(params: {
  measures?: string[];
  equipmentId: string;
  from: DateTime;
  to: DateTime;
  bucket?: string;
}) {
  const { measures = [], bucket = "telemetry" } = params;
  const startTime = params.from.toUTC().toISO();
  const stopTime = params.to.toUTC().toISO();

  const queryFilter =
    measures.map((m) => `r._field == "${m}"`).join(" or ") || "true";

  const query = flux`
    from(bucket: ${bucket})
      |> range(start: ${fluxDateTime(startTime)}, stop: ${fluxDateTime(
    stopTime,
  )})
      |> filter(fn: (r) =>
        r._measurement == "telemetry" and
        r.equipmentId == ${params.equipmentId} and
        (${fluxExpression(queryFilter)})
      )
      |> pivot(rowKey: ["_time"], columnKey: ["_field"], valueColumn: "_value")
  `;

  return query.toString();
}

export function getPelicanAirQuery(params: {
  equipmentId: string;
  from: DateTime;
  to: DateTime;
  measures?: string[];
  bucket?: string;
  granularity?: string;
}) {
  const startTime = params.from.toUTC().toISO();
  const stopTime = params.to.toUTC().toISO();
  const granularity = params.granularity || "1m";

  const query = flux`
    from(bucket: "devices_telemetry")
      |> range(start: ${fluxDateTime(startTime)}, stop: ${fluxDateTime(
    stopTime,
  )})
      |> filter(fn: (r) =>
        r._measurement == "pelican_thermostat" and
        r.equipmentId == ${params.equipmentId} and
        (r._field == "spaceTemp" or r._field == "humidity" or r._field == "heatSetting" or r._field == "coolSetting")
      )
      |> aggregateWindow(every: ${fluxExpression(
        granularity,
      )}, fn: mean, createEmpty: false)
      |> map(fn: (r) => ({ r with _value: float(v: r._value) }))
      |> pivot(rowKey: ["_time"], columnKey: ["_field"], valueColumn: "_value")
  `;

  return query.toString();
}

/**
 * gets the flux query for the last call data within the specified range
 * @param params
 * @returns
 */
export function getLastCallDataFluxQuery(params: {
  equipmentId: string;
  from?: string;
  to?: string;
}) {
  const query = flux`
    from(bucket: "devices_telemetry")
      |> range(start: ${fluxDateTime(
        params.from ?? DateTime.now().toUTC().minus({ days: 1 }).toISO(),
      )}, stop: ${fluxDateTime(params.to ?? DateTime.now().toUTC().toISO())})
      |> filter(fn: (r) => r._measurement == "telemetry")
      |> filter(fn: (r) => r.equipmentId == ${params.equipmentId})
      |> filter(fn: (r) => (r._field == "callForCool" or r._field == "callForHeat") and r._value == true)
      |> sort(columns: ["_time"], desc: true)
      |> last(column: "_time")
  `;

  return query.toString();
}

export function getElectricChartFluxQuery(params: {
  measures: string[];
  equipmentId: string;
  from: DateTime;
  bucket: string;
  to: DateTime;
}) {
  const measuresFilter = params.measures
    .map((m) => `r._field == "${m}"`)
    .join(" or ");

  const query = flux`
    from(bucket: ${params.bucket})
      |> range(start: ${fluxDateTime(
        params.from.toUTC().toISO(),
      )}, stop: ${fluxDateTime(params.to.toUTC().toISO())})
      |> filter(fn: (r) => r._measurement == "telemetry")
      |> filter(fn: (r) => r.equipmentId == ${params.equipmentId})
      |> filter(fn: (r) => ${fluxExpression(measuresFilter)})
      |> group(columns: ["_field"])
      |> pivot(columnKey: ["_field"], rowKey: ["_time"], valueColumn: "_value")
      |> map(fn: (r) => ({ r with noCall: if not r.callForCool and not r.callForHeat then true else false}))
      |> map(fn: (r) => ({ r with kwatts: r.watts / 1000.0 }))
      |> map(fn: (r) => ({ r with kbtuhTotal: r.btuhTotal / 1000.0 }))
      |> map(fn: (r) => ({ r with kbtuhSensible: r.btuhSensible / 1000.0 }))
      |> map(fn: (r) => ({ r with kbtuhLatent: r.btuhLatent / 1000.0 }))
      |> sort(columns: ["_time"], desc: false)
  `;

  return query.toString();
}

export function getCallCyclesFluxQuery(params: {
  equipmentId: string;
  from: DateTime;
  to: DateTime;
  bucket: string;
}) {
  const query = flux`
    from(bucket: ${params.bucket})
      |> range(start: ${fluxDateTime(
        params.from.toUTC().toISO(),
      )}, stop: ${fluxDateTime(params.to.toUTC().toISO())})
      |> filter(fn: (r) => r._measurement == "telemetry")
      |> filter(fn: (r) => r.equipmentId == ${params.equipmentId})
      |> filter(fn: (r) => r._field == "callForCool" or r._field == "callForHeat")
      |> group(columns: ["_field"])
      |> pivot(columnKey: ["_field"], rowKey: ["_time"], valueColumn: "_value")
      |> map(fn: (r) => ({ r with noCall: if not r.callForCool and not r.callForHeat then true else false}))
      |> sort(columns: ["_time"], desc: false)
  `;

  return query.toString();
}

export function getAirSideCallStatusQuery(params: { equipmentId: string }) {
  const query = flux`
    from(bucket: "devices_telemetry")
      |> range(start: -1d)
      |> filter(fn: (r) => r._measurement == "telemetry")
      |> filter(fn: (r) => r.equipmentId == ${params.equipmentId})
      |> filter(fn: (r) => r._field == "wst" or r._field == "wrt" or r._field == "ty" or r._field == "pc")
      |> last()
      |> pivot(rowKey:["_time"], columnKey: ["_field"], valueColumn: "_value")
  `;

  return query.toString();
}

export function getChillerWaterLoopChartFluxQuery(params: {
  measures: string[];
  equipmentId: string;
  from: DateTime;
  bucket: string;
  to: DateTime;
}) {
  const measuresFilter = params.measures
    .map((m) => `r._field == "${m}"`)
    .join(" or ");

  const query = flux`
    from(bucket: ${params.bucket})
      |> range(start: ${fluxDateTime(
        params.from.toUTC().toISO(),
      )}, stop: ${fluxDateTime(params.to.toUTC().toISO())})
      |> filter(fn: (r) => r._measurement == "telemetry")
      |> filter(fn: (r) => r.equipmentId == ${params.equipmentId})
      |> filter(fn: (r) => ${fluxExpression(measuresFilter)})
      |> pivot(columnKey: ["_field"], rowKey: ["_time"], valueColumn: "_value")
      |> sort(columns: ["_time"], desc: false)
  `;

  return query.toString();
}
