import { useInfiniteQuery } from "@tanstack/react-query";

import {
  DeviceService,
  type DeviceEventSeverity,
  type DeviceEventType,
} from "../../../_core/services/client";

const PAGE_SIZE = 20;

export type DeviceEventsFilters = {
  type?: DeviceEventType;
  severity?: DeviceEventSeverity;
};

export const deviceEventsQueryKeys = {
  list: (deviceId: string, filters: DeviceEventsFilters) => [
    "devices",
    deviceId,
    "events",
    filters,
  ],
};

export function useDeviceEventsQuery(
  deviceId: string,
  filters: DeviceEventsFilters = {},
) {
  return useInfiniteQuery({
    queryKey: deviceEventsQueryKeys.list(deviceId, filters),
    queryFn: ({ pageParam }) =>
      DeviceService.listDeviceEvents(deviceId, {
        ...filters,
        take: PAGE_SIZE,
        cursor: pageParam as string | undefined,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.pagination?.nextCursor ?? undefined,
    enabled: !!deviceId,
  });
}
