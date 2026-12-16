import {
  FailedTrainingDevice,
  TrainingLogResponse,
  TrainingLogsResponse,
  TrainingLogsSummary,
} from "./trainingLogs.api";

function isNewerAttempt(
  candidate: TrainingLogResponse,
  current: TrainingLogResponse,
): boolean {
  if (candidate.started_at !== current.started_at) {
    return candidate.started_at > current.started_at;
  }

  return candidate.id > current.id;
}

export function aggregateTrainingLogs(
  response: TrainingLogsResponse,
): TrainingLogsSummary {
  const latestByDevice = new Map<string, TrainingLogResponse>();

  response.logs.forEach((entry) => {
    const deviceId = entry.device_id;

    if (!deviceId) {
      return;
    }

    const current = latestByDevice.get(deviceId);

    if (!current || isNewerAttempt(entry, current)) {
      latestByDevice.set(deviceId, entry);
    }
  });

  const statusByDevice = new Map(
    response.equipment.map((entry) => [entry.device_id, entry.status]),
  );

  const pulseIds = [
    ...new Set(response.pulseIds.filter((deviceId) => deviceId)),
  ];

  const trainedDeviceIds: string[] = [];
  const notTrainedDevices: FailedTrainingDevice[] = [];
  const unattemptedDeviceIds: string[] = [];

  pulseIds.forEach((deviceId) => {
    const entry = latestByDevice.get(deviceId);

    if (!entry) {
      unattemptedDeviceIds.push(deviceId);
    } else if (entry.status === "success") {
      trainedDeviceIds.push(deviceId);
    } else {
      notTrainedDevices.push({
        deviceId,
        failureReason: entry.failure_reason,
        status: statusByDevice.get(deviceId) ?? null,
      });
    }
  });

  trainedDeviceIds.sort();
  notTrainedDevices.sort((first, second) =>
    first.deviceId.localeCompare(second.deviceId),
  );
  unattemptedDeviceIds.sort();

  return {
    totalDevices: pulseIds.length,
    trainedCount: trainedDeviceIds.length,
    notTrainedCount: notTrainedDevices.length,
    unattemptedCount: unattemptedDeviceIds.length,
    trainedDeviceIds,
    notTrainedDevices,
    unattemptedDeviceIds,
  };
}
