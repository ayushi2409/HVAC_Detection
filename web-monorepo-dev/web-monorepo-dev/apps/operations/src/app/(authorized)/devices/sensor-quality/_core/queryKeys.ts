export const sensorQualityQueryKeys = {
  list: (buildingIds: string[], startDate?: string, endDate?: string) => [
    "sensor-quality",
    "list",
    [...buildingIds].sort().join(","),
    startDate ?? "",
    endDate ?? "",
  ],
  records: (
    deviceId: string,
    numberOfCircuit: number,
    startDate?: string,
    endDate?: string,
  ) => [
    "sensor-quality",
    "records",
    deviceId,
    numberOfCircuit,
    startDate ?? "",
    endDate ?? "",
  ],
};
