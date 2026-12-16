import { DeviceType } from "@nclarityai/contracts";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import { deviceTypeQueryKeys } from "@/app/(authorized)/devices/config/_core/queryKeys";
import { DeviceTypeService } from "@/app/(authorized)/devices/config/_core/service.client";

export function useDeviceTemplatesQuery(
  options?: UseQueryOptions<DeviceType[]>,
) {
  return useQuery<DeviceType[]>({
    ...options,
    queryKey: deviceTypeQueryKeys.listAll,
    queryFn: DeviceTypeService.getAllDeviceTypes,
  });
}
