// We need move this to query keys factory??

export const CBMQueryKeys = {
  buildingList: ["cbmBuildings"],
  cbmInsightsPerEquipment: (buildingId: string, equipmentId: string) => [
    "cbmInsightsPerEquipment",
    equipmentId,
    buildingId,
  ],
  cbmHistory: (equipmentId: string, insightId: string) => [
    "cbmHistory",
    equipmentId,
    insightId,
  ],
  cbmLogs: (insightId: string) => ["cbmLogs", insightId],
  cbmConditionStatus: (id: string) => ["cbmConditionStatus", id],
  cbmHistoryRelapses: (cbmHistoryId: string) => [
    "cbmHistoryRelapses",
    cbmHistoryId,
  ],
};
