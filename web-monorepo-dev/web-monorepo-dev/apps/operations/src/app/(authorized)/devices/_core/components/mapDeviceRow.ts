import { GetAllDeviceResponseData } from "../services/client";
import { DeviceTableData } from "./columns";

export function mapDeviceToRow(
  device: GetAllDeviceResponseData,
): DeviceTableData {
  return {
    id: device.id,
    deviceId: device.deviceId,
    deviceType: device.type.name,
    typeId: device.type.id,
    companyName: device.corporate?.companyName ?? "Unallocated",
    state: device.state,
    corporateId: device.corporateId,
    equipmentId: device.equipment?.id,
    building: device.building,
    attachedDevices: device.attachedDevices,
    gatewayId: device?.meta?.gatewayInternalId ?? "",
    isGateway: device?.isGateway,
    deviceStatus: device.deviceStatus?.status ?? null,
    mac: device.deviceStatus?.mac ?? null,
    firmwareVersion: device.deviceStatus?.firmwareVersion ?? null,
    signalStrength: device.deviceStatus?.signalStrength ?? null,
    lastRead: device.deviceStatus?.lastRead ?? null,
  };
}

export type InitialDevicesData = {
  rows: DeviceTableData[];
  lastRow: number;
};
