import { DeviceState } from "@nclarityai/contracts";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import {
  DeviceResponseData,
  DeviceService,
} from "@/app/(private)/devices/_core/service";
import { deviceKeys } from "@/core/factories/queryKeys.factory";

export function getAllDeviceQueryDefinition(state?: DeviceState) {
  const queryKey = deviceKeys.list(state);

  return {
    queryKey,
    queryFn: () => DeviceService.getAllForCurrentCorporate(state),
  };
}

export function useGetAllDeviceQuery(
  state?: DeviceState,
  options?: UseQueryOptions<DeviceResponseData[]>,
) {
  const queryDefinition = getAllDeviceQueryDefinition(state);

  const query = useQuery<DeviceResponseData[]>({
    ...queryDefinition,
    ...options,
  });

  return query;
}

export function useGetDeviceStatusQuery(deviceId: string) {
  const queryKey = deviceKeys.status(deviceId);

  return useQuery({
    queryKey,
    queryFn: () => DeviceService.getDeviceStatus(deviceId),
  });
}
