import { determineBucket } from "@nclarity/shared";
import type { TSDB } from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/client";
import { ApiResponse } from "@/core/types";

function getDiffFromRange(
  startISO: string,
  stopISO: string,
): {
  hours: number;
  days: number;
} {
  const startMs = new Date(startISO).getTime();
  const stopMs = new Date(stopISO).getTime();
  const totalHours = (stopMs - startMs) / (60 * 60 * 1000);
  const days = Math.floor(totalHours / 24);
  const hours = Math.floor(totalHours % 24);

  return { days, hours };
}

export function buildTelemetryFluxQuery(params: {
  deviceId: string;
  measureKeys: string[];
  startISO: string;
  stopISO: string;
  bucket?: string;
  skipMeasureFilter?: boolean;
  skipPivotSort?: boolean;
}): string {
  const {
    deviceId,
    measureKeys,
    startISO,
    stopISO,
    bucket: bucketParam,
    skipMeasureFilter,
    skipPivotSort,
  } = params;

  const bucket =
    bucketParam ?? determineBucket(getDiffFromRange(startISO, stopISO)).bucket;
  const measureFilter =
    !skipMeasureFilter && measureKeys.length > 0
      ? `|> filter(fn: (r) => ${measureKeys
          .map((k) => `r._field == "${k}"`)
          .join(" or ")})\n  `
      : "";

  const base = `from(bucket: "${bucket}")
  |> range(start: time(v: "${startISO}"), stop: time(v: "${stopISO}"))
  |> filter(fn: (r) => r._measurement == "telemetry")
  |> filter(fn: (r) => r.deviceId == "${deviceId}")
  ${measureFilter}`.trimEnd();

  if (skipPivotSort) {
    return base;
  }

  return `${base}
  |> pivot(columnKey: ["_field"], rowKey: ["_time"], valueColumn: "_value")
  |> sort(columns: ["_time"], desc: false)`;
}

export async function postTelemetryQuery(
  query: string,
): Promise<TSDB.TelemetryRecord[]> {
  const response = await HttpClient.client
    .post("v3/telemetry/query", { json: { query } })
    .json<ApiResponse<TSDB.TelemetryRecord[]>>();

  return response.data ?? [];
}
