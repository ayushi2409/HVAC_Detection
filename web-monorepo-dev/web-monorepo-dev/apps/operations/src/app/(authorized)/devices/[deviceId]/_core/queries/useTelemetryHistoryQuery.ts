import type { TSDB } from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";
import { Maybe } from "yup/lib/types";

import {
  buildTelemetryFluxQuery,
  postTelemetryQuery,
} from "../services/telemetryQuery.client";
import { useTelemetryStore } from "../store/telemetry";

export const telemetryHistoryQueryKeys = {
  list: (
    deviceId: string,
    measureKeys: string[],
    startISO: string,
    endISO: string,
    bucket: string,
  ) => ["telemetry-history", deviceId, measureKeys, startISO, endISO, bucket],
};

export function useTelemetryHistoryQuery(
  fluxDeviceId: Maybe<string>,
  measureKeys: string[],
  enabled = true,
) {
  const startDate = useTelemetryStore((s) => s.startDate);
  const endDate = useTelemetryStore((s) => s.endDate);
  const bucket = useTelemetryStore((s) => s.bucket);

  return useQuery({
    queryKey: telemetryHistoryQueryKeys.list(
      fluxDeviceId ?? "",
      measureKeys,
      startDate.toISO(),
      endDate.toISO(),
      bucket,
    ),
    queryFn: async (): Promise<TSDB.TelemetryRecord[]> => {
      if (!fluxDeviceId || measureKeys.length === 0) return [];

      const query = buildTelemetryFluxQuery({
        deviceId: fluxDeviceId,
        measureKeys,
        startISO: startDate.toISO(),
        stopISO: endDate.toISO(),
        bucket,
      });

      return postTelemetryQuery(query);
    },
    enabled: enabled && !!fluxDeviceId && measureKeys.length > 0,
    select: (records) =>
      records.map((record) => {
        const rounded = { ...record };

        for (const key of Object.keys(rounded) as (keyof typeof rounded)[]) {
          const val = rounded[key];

          if (typeof val === "number" && !Number.isInteger(val)) {
            (rounded as Record<string, unknown>)[key] =
              Math.round(val * 100) / 100;
          }
        }

        return rounded;
      }),
  });
}
