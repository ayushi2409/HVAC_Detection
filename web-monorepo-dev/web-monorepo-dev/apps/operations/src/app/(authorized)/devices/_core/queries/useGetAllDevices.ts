import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import {
  DeviceService,
  type GetAllDeviceResponseData,
} from "../services/client";

export const deviceQueryKeys = {
  listAll: () => ["device", "list"],
  status: (deviceId: string) => ["devices", deviceId, "status"],
  statusPolling: (deviceId: string) => [
    "devices",
    deviceId,
    "status",
    "polling",
  ],
  detail: (deviceId: string) => ["devices", deviceId, "detail"],
  listByCorporate: (
    corporateId: number,
    filters: {
      typeId?: string;
    },
  ) => ["devices", "corporate", corporateId, JSON.stringify(filters)],
};

export default function useGetAllDeviceQuery(
  options?: UseQueryOptions<GetAllDeviceResponseData[]>,
) {
  const deviceQuery = useQuery({
    queryKey: deviceQueryKeys.listAll(),
    queryFn: DeviceService.getAllDevices,
    refetchOnMount: true,
    ...options,
  });

  return deviceQuery;
}

export function useGetDeviceStatusQuery(deviceId: string) {
  const queryKey = deviceQueryKeys.status(deviceId);

  return useQuery({
    queryKey,
    queryFn: () => DeviceService.getDeviceStatus(deviceId),
  });
}

export function useGetDeviceDetailQuery(deviceId: string) {
  return useQuery({
    queryKey: deviceQueryKeys.detail(deviceId),
    queryFn: () => DeviceService.getDeviceById({ deviceId }),
    enabled: Boolean(deviceId),
    refetchOnMount: false,
  });
}

/**
 *
 * @param corporateId
 * @param filters
 * @param filter.typeId type of device
 * @param filter.isGateway -1: all devices, including gateways, 0: all devices that are not gateways, 1: all devices that are gateways only
 * @param filter.gatewayId undefined: all devices based on the isGateway filter, null: all devices based on the isGateway filter and that are not assigned to a gateway, string: all devices based on the isGateway filter and that are assigned to the gateway with the given id
 * @returns
 */
export function useGetDevicesByCorporateIdQuery(
  corporateId: number,
  filters: {
    typeId?: string;
    // -1: all devices, including gateways,
    // 0: all devices that are not gateways,
    // 1: all devices that are gateways only
    isGateway?: "-1" | "0" | "1";
    // undefined: all devices based on the isGateway filter
    // 0: all devices based on the isGateway filter and that are not assigned to a gateway
    // string: all devices based on the isGateway filter and that are assigned to the gateway with the given id
    gatewayId?: string | "0";
  },
) {
  const queryKey = deviceQueryKeys.listByCorporate(corporateId, filters);

  return useQuery({
    queryKey,
    queryFn: () => DeviceService.getDevicesByCorporateId(corporateId, filters),
  });
}
