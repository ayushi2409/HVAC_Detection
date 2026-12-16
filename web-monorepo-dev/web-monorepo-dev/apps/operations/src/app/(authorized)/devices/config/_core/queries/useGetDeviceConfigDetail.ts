import { DeviceInitialConfig } from "@nclarityai/contracts";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import { devicesConfigQueryKeys } from "@/app/(authorized)/devices/config/_core/queryKeys";
import { DevicesConfigService } from "@/app/(authorized)/devices/config/_core/service.client";

export function useGetDeviceConfigDetailQuery(
  deviceId: string,
  options?: UseQueryOptions<DeviceInitialConfig>,
) {
  const query = useQuery({
    queryKey: devicesConfigQueryKeys.deviceConfigDetail(deviceId),
    queryFn: () => DevicesConfigService.getDeviceConfigRecord(deviceId),
    ...options,
  });

  return query;
}
