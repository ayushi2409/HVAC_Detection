import {
  AlertTriggerStatus,
  RuleAlertSeverity,
  RuleDispatcherAction,
  TSDB,
} from "@nclarityai/contracts";

import { HttpClient } from "../core/client";
import { ApiResponse } from "../core/types";

export type UnresolvedAlert = {
  ruleId: string;
  alert: {
    name: string;
    severity: RuleAlertSeverity;
    dispatcherAction: RuleDispatcherAction;
    recommendations: string;
    id: string;
  };
  triggeredAt: number;
  lastTriggeredAt: number;
  elapsedTime: number;
  deviceId: string;
  status: string;
  id: string;
  equipmentId: string;
};

/** An AI-detected fault, listed alongside rule alerts on the same equipment. */
export type UnresolvedAiFault = {
  id: number;
  parent_id: number;
  device_id: string;
  telemetry_id: number;
  created_at: string;
  ts_time: string;
  is_correct: boolean;
  is_reviewed: boolean;
  is_resolved: boolean;
  sent_email: boolean;
  feedback: string;
  category: string;
  unit_tag: string;
  instructions: string | null;
  quality_label: string;
  fault_type: string;
  /** Lowercased display scale, e.g. `"critical"`. */
  display_severity: string;
  confidence: string;
  symptom: string;
  possible_causes: string[];
  recommended_checks: string[];
  technical_explanation: string;
  key_telemetry: Record<string, number>;
};

export type AlertRelapseMetadata = {
  count: number;
  lastRelapse: TSDB.Alert;
  durationInMinutes: number;
};

export class AlertsService {
  static async getUnresolvedAlerts(
    equipmentId: string,
    status = AlertTriggerStatus.TRIGGERED,
  ) {
    const response = await HttpClient.client
      .get("v3/alerts", {
        searchParams: {
          status,
          equipmentId,
        },
        timeout: 50000,
      })
      .json<ApiResponse<UnresolvedAlert[]>>();

    return response.data;
  }

  static async getUnresolvedAiFaults(equipmentId: string) {
    const response = await HttpClient.client
      .get(`v3/aifaults/unresolved/${equipmentId}`, {
        timeout: 50000,
      })
      .json<ApiResponse<UnresolvedAiFault[]>>();

    return response.data;
  }

  static async getAlertRelapses(params: { alertId: string }) {
    const response = await HttpClient.client
      .get(`v3/alerts/${params.alertId}/relapses`, {
        timeout: 120000,
      })
      .json<ApiResponse<AlertRelapseMetadata>>();

    return response.data;
  }
}
