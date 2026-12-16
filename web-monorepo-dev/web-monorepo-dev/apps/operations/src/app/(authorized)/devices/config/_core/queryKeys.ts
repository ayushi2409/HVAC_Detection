export const devicesConfigQueryKeys = {
  listAll: (search?: string) => ["devices-config", "list", "all", search],
  equipmentDetail: (deviceId: string) => [
    "devices-config",
    "equipment-detail",
    deviceId,
  ],
  deviceConfigDetail: (deviceConfigId: string) => [
    "devices-config",
    "detail",
    deviceConfigId,
  ],
};

export const deviceTypeQueryKeys = {
  listAll: ["device-type", "list", "all"],
};
