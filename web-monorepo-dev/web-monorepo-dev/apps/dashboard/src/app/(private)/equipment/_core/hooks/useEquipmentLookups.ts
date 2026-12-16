import { useQuery } from "@tanstack/react-query";

import { DeviceService } from "@/app/(private)/devices/_core/service";
import { equipmentKeys } from "@/core/factories/queryKeys.factory";

const LOOKUP_STALE_TIME_MS = 24 * 60 * 60 * 1000;

type DeviceLookups = {
  typeByDeviceId: Map<string, string>;
  gatewayIdByDeviceId: Map<string, string>;
};

async function fetchDeviceLookups(): Promise<DeviceLookups> {
  const devices = await DeviceService.getAllForCurrentCorporate();
  const typeByDeviceId = new Map<string, string>();
  const gatewayIdByDeviceId = new Map<string, string>();

  for (const device of devices) {
    if (device.type?.name) {
      typeByDeviceId.set(device.id, device.type.name);
    }

    if (device.gateway?.deviceId) {
      gatewayIdByDeviceId.set(device.id, device.gateway.deviceId);
    }
  }

  return { typeByDeviceId, gatewayIdByDeviceId };
}

export function useDeviceTypeLookup() {
  return useQuery({
    queryKey: equipmentKeys.deviceLookups,
    queryFn: fetchDeviceLookups,
    staleTime: LOOKUP_STALE_TIME_MS,
    select: (lookups) => lookups.typeByDeviceId,
  });
}

export function useGatewayIdLookup() {
  return useQuery({
    queryKey: equipmentKeys.deviceLookups,
    queryFn: fetchDeviceLookups,
    staleTime: LOOKUP_STALE_TIME_MS,
    select: (lookups) => lookups.gatewayIdByDeviceId,
  });
}
