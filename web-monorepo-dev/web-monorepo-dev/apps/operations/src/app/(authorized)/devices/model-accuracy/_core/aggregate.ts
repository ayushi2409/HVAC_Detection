import {
  ModelAccuracyEquipmentResponse,
  ModelAccuracyRecord,
  ModelAccuracyResponse,
} from "./modelAccuracy.api";

export function aggregateModelAccuracy(
  response: ModelAccuracyResponse,
): ModelAccuracyRecord[] {
  const equipmentByDevice = new Map<string, ModelAccuracyEquipmentResponse>();

  response.equipment.forEach((entry) => {
    if (entry.device_id) {
      equipmentByDevice.set(entry.device_id, entry);
    }
  });

  const totalsByDevice = new Map<string, ModelAccuracyRecord>();

  response.faults.forEach((entry) => {
    const deviceId = entry.device_id;
    const equipment = equipmentByDevice.get(deviceId)!;

    const record = totalsByDevice.get(deviceId) ?? {
      deviceId,
      equipmentName: equipment.equipment_name,
      buildingName: equipment.building_name,
      systemType: equipment.system_type,
      totalCount: 0,
      correctCount: 0,
      falsePositiveCount: 0,
      falsePositiveFeedback: [],
    };

    record.totalCount += 1;

    if (
      entry.is_resolved &&
      entry.is_correct &&
      entry.quality_label === "valid"
    ) {
      record.correctCount += 1;
    } else if (
      entry.is_resolved &&
      !entry.is_correct &&
      entry.quality_label === "invalid"
    ) {
      record.falsePositiveCount += 1;
      record.falsePositiveFeedback.push({
        id: entry.id,
        createdAt: entry.created_at,
        feedback: entry.feedback,
        qualityLabel: entry.quality_label,
      });
    }

    totalsByDevice.set(deviceId, record);
  });

  // Newest feedback first inside each device.
  totalsByDevice.forEach((record) => {
    record.falsePositiveFeedback.sort((newer, older) =>
      older.createdAt.localeCompare(newer.createdAt),
    );
  });

  // Most-reviewed devices first; ties resolved by pulse id for a stable order.
  const recordsByReviewCount = [...totalsByDevice.values()].sort(
    (firstDevice, secondDevice) =>
      secondDevice.totalCount - firstDevice.totalCount ||
      firstDevice.deviceId.localeCompare(secondDevice.deviceId),
  );

  return recordsByReviewCount;
}
