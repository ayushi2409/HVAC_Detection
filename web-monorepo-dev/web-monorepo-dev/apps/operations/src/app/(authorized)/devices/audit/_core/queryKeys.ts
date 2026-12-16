export const devicesAuditQueryKeys = {
  list: (buildingIds: string[]) => [
    "devices-audit",
    "list",
    buildingIds.sort().join(","),
  ],
};
