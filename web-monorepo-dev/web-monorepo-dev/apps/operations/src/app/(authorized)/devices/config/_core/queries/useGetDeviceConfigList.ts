import { DeviceInitialConfig } from "@nclarityai/contracts";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import { devicesConfigQueryKeys } from "@/app/(authorized)/devices/config/_core/queryKeys";
import { DevicesConfigService } from "@/app/(authorized)/devices/config/_core/service.client";

export function useGetDeviceConfigList(
  search: string,
  options?: UseQueryOptions<DeviceInitialConfig[]>,
) {
  return useQuery<DeviceInitialConfig[]>({
    queryKey: devicesConfigQueryKeys.listAll(search),
    queryFn: () => DevicesConfigService.getAllDeviceConfigRecords(search),
    ...options,
  });
}
