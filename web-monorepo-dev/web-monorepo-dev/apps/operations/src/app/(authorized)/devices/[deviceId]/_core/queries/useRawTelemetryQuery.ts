import { useInfiniteQuery } from "@tanstack/react-query";

import {
  DeviceService,
  type RawTelemetryPage,
} from "../../../_core/services/client";
import {
  earliestReachable,
  previousWindow,
  type RawDataAnchor,
  type RawDataWindow,
} from "../utils/rawDataSearchParams";

export const RAW_TELEMETRY_PAGE_SIZE = 20;

export type RawTelemetryPageParam = {
  window: RawDataWindow;
  cursor?: string;
};

export const rawTelemetryQueryKeys = {
  list: (deviceId: string, anchor: RawDataAnchor) => [
    "device",
    deviceId,
    "raw-telemetry",
    anchor.pinned ? anchor.to : "latest",
  ],
};

export function nextRawTelemetryPageParam(
  lastPage: RawTelemetryPage,
): RawTelemetryPageParam | undefined {
  const lastWindow = lastPage.meta.window;

  if (lastPage.pagination.nextCursor) {
    return { window: lastWindow, cursor: lastPage.pagination.nextCursor };
  }

  const earliest = earliestReachable(
    lastPage.meta.historyStartsAt,
    lastPage.meta.retentionDays,
  );
  const older = previousWindow(lastWindow, earliest);

  return older ? { window: older } : undefined;
}

export function useRawTelemetryQuery(deviceId: string, anchor: RawDataAnchor) {
  return useInfiniteQuery({
    queryKey: rawTelemetryQueryKeys.list(deviceId, anchor),
    queryFn: ({ pageParam }) => {
      const param = pageParam as RawTelemetryPageParam | undefined;

      if (param) {
        return DeviceService.listRawTelemetry(deviceId, {
          from: param.window.from,
          to: param.window.to,
          limit: RAW_TELEMETRY_PAGE_SIZE,
          cursor: param.cursor,
        });
      }

      return DeviceService.listRawTelemetry(deviceId, {
        to: anchor.pinned ? anchor.to : undefined,
        limit: RAW_TELEMETRY_PAGE_SIZE,
      });
    },
    getNextPageParam: nextRawTelemetryPageParam,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
