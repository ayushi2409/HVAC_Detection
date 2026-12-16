import { useQuery } from "@tanstack/react-query";

import { DeviceService } from "../devices/service";

const deviceKeys = {
  status: (deviceId: string) => ["devices", deviceId, "status"],
};

export function useGetDeviceStatusQuery(deviceId: string, options = {}) {
  const queryKey = deviceKeys.status(deviceId);

  return useQuery({
    queryKey,
    queryFn: () => DeviceService.getDeviceStatus(deviceId),
    refetchOnWindowFocus: false,
    retry: false,
    ...options,
  });
}
