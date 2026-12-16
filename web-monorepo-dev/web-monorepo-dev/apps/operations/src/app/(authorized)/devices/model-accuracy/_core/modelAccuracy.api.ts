/* eslint-disable camelcase */

export interface ModelAccuracyFeedbackResponse {
  id: number;
  device_id: string;
  is_correct: boolean;
  is_resolved: boolean;
  quality_label: string;
  feedback: string | null;
  created_at: string;
}

export interface ModelAccuracyEquipmentResponse {
  device_id: string;
  equipment_name: string;
  building_name: string;
  system_type: string;
}

export interface ModelAccuracyResponse {
  faults: ModelAccuracyFeedbackResponse[];
  equipment: ModelAccuracyEquipmentResponse[];
}

export type ModelAccuracyFeedbackEntry = {
  id: number;
  createdAt: string;
  feedback: string | null;
  qualityLabel: string | null;
};

// One table row: a device with its review counts, aggregated from the response
// above.
export type ModelAccuracyRecord = {
  deviceId: string;
  equipmentName: string;
  buildingName: string;
  systemType: string;
  totalCount: number;
  correctCount: number;
  falsePositiveCount: number;
  falsePositiveFeedback: ModelAccuracyFeedbackEntry[];
};

export type GetModelAccuracyParams = {
  buildingIds: string[];
  // "YYYY-MM-DD"
  startDate?: string;
  endDate?: string;
};
