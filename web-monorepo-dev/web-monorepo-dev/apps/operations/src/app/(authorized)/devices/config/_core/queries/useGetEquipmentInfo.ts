import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import { devicesConfigQueryKeys } from "../queryKeys";
import {
  DevicesConfigService,
  GetDeviceDetailsResponse,
} from "../service.client";

export function useGetDeviceConfigDetail(
  deviceId: string,
  options?: UseQueryOptions<GetDeviceDetailsResponse>,
) {
  const query = useQuery<GetDeviceDetailsResponse>({
    queryKey: devicesConfigQueryKeys.equipmentDetail(deviceId),
    queryFn: () => DevicesConfigService.getDeviceDetails(deviceId),
    ...options,
  });

  return query;
}
