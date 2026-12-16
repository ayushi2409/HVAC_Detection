import {
  Device,
  EquipmentStatus,
  EquipmentStatusRecord,
  RuleAlertSeverity,
  RuleDispatcherAction,
} from "@nclarityai/contracts";

export const EquipmentStatusMap: Record<EquipmentStatus, string> = {
  AwaitingInstallation: "Awaiting Installation",
  MissingProfile: "Missing Profile",
  Offline: "Offline",
  Online: "Online",
} as const;

export const EquipmentConditionColorsMap: Record<
  RuleAlertSeverity | "reviewed",
  string
> = {
  stable: "#4CAF50",
  general: "#EBC844",
  moderate: "#F16C20",
  critical: "#C02E1D",
  reviewed: "#2E9BBC",
} as const;

export type EquipmentListWithSetting = {
  equipmentId: string;
  equipmentName: string;
  profileName: string;
  customerName?: string;
  buildingName: string;
  street?: string;
  city?: string;
  status?: EquipmentStatusRecord;
  equipmentCondition?: EquipmentStatusRecord["condition"];
  pulseId: string;
  documentId: string;
  activeInsights?: {
    ruleId: string;
    alert: {
      name: string;
      severity: RuleAlertSeverity;
      dispatcherAction: RuleDispatcherAction;
      recommendations: string;
      _id: string;
    };
    triggeredAt: number;
    lastTriggeredAt: number;
    elapsedTime: number;
    deviceId: string;
    status: string;
  }[];
  installDate?: number;
  deviceType: string;
  gatewayId?: string;
  deviceId: string;
  device?: Pick<Device, "id" | "deviceId" | "status" | "state">;
  modelStatus?: string;
  modelStatusReason?: string;
};
