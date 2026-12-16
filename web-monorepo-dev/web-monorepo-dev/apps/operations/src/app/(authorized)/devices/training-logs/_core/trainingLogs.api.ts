/* eslint-disable camelcase */
import type { ReactNode } from "react";

export type TrainingStatus = "success" | "failed";

export interface TrainingLogResponse {
  id: number;
  attempt_id: number;
  device_id: string;
  label: string;
  mode: string;
  status: TrainingStatus;
  failure_reason: string | null;
  started_at: string;
}

export type DeviceStatus = "Online" | "Offline" | "AwaitingInstallation";

export interface TrainingEquipmentResponse {
  device_id: string;
  equipment_name: string;
  building_name: string;
  system_type: string;
  status: DeviceStatus;
}

export interface TrainingLogsResponse {
  logs: TrainingLogResponse[];
  pulseIds: string[];
  equipment: TrainingEquipmentResponse[];
}

export type FailedTrainingDevice = {
  deviceId: string;
  failureReason: string | null;
  status: DeviceStatus | null;
};

export interface TrainingDataCountResponse {
  total: number;
  success: number;
  failed: number;
  unattempted: number;
  offline: number;
}

export type TrainingLogsSummary = {
  totalDevices: number;
  trainedCount: number;
  notTrainedCount: number;
  unattemptedCount: number;
  trainedDeviceIds: string[];
  notTrainedDevices: FailedTrainingDevice[];
  unattemptedDeviceIds: string[];
};

export type GetTrainingLogsParams = {
  buildingIds: string[];
};

export type StatusCardProps = {
  label: string;
  count: number;
  labelClassName: string;
  children: ReactNode;
};

export type DeviceIdListProps = {
  deviceIds: string[];
};

export type FailedDevicesTableProps = {
  devices: FailedTrainingDevice[];
};
