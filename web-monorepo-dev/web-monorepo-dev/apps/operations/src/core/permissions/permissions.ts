import {
  AccountsIcon,
  ActivityIcon,
  DeviceConfigIcon,
  DeviceHubRoundedIcon,
  DeviceTypeIcon,
  DiagnosticsIcon,
  ExplorerIcon,
  HistoryRoundedIcon,
  InsightsIcon,
  PulsesIcon,
  UsersIcon,
} from "@nclarity/ui";
import { TableCellsIcon } from "@heroicons/react/20/solid";
import { SvgIconProps } from "@mui/material";
import React from "react";

export type Permission = "Administrator" | "SuccessManager";

export const PERMISSIONS = ["Administrator", "SuccessManager"];

export type PageId =
  | "Accounts"
  | "Pulses"
  | "Users"
  | "Privacy"
  | "Tos"
  | "Profile"
  | "Devices"
  | "Simulator"
  | "TelemetryHistory"
  | "DeviceAudit"
  | "SensorQuality"
  | "ModelAccuracy"
  | "TrainingLogs"
  | "DeviceConfig"
  | "DeviceConfigItem"
  | "DeviceExplorer"
  | "DeviceTypes"
  | "BroadcastMessages";

export type ChildItem = {
  id: PageId;
  title: string;
  route: string;
};

export type NavigationItem = {
  id: PageId;
  title: string;
  Icon: React.FC<SvgIconProps> | typeof TableCellsIcon;
  route: string;
  children?: ChildItem[];
};

export type NavigationItems = ReadonlyArray<NavigationItem>;

type PermissionsMapType = {
  [key in Permission]: Array<PageId>;
};

const generalPages: PageId[] = ["Privacy", "Tos", "Profile"];

const PermissionsMap: PermissionsMapType = {
  Administrator: [
    ...generalPages,
    "Accounts",
    "Pulses",
    "Users",
    "Simulator",
    "TelemetryHistory",
    "DeviceConfig",
    "DeviceAudit",
    "SensorQuality",
    "ModelAccuracy",
    "TrainingLogs",
    "DeviceExplorer",
    "DeviceTypes",
    "BroadcastMessages",
  ],
  SuccessManager: [
    ...generalPages,
    "Accounts",
    "Pulses",
    "Users",
    "Simulator",
    "BroadcastMessages",
  ],
};

export const TOOLS_PAGES: NavigationItems = [
  {
    id: "Simulator",
    title: "Device Simulator",
    Icon: DeviceHubRoundedIcon,
    route: "/devices/simulator",
  },
  {
    id: "TelemetryHistory",
    title: "Telemetry History",
    Icon: HistoryRoundedIcon,
    route: "/telemetry-history",
  },
  {
    id: "BroadcastMessages",
    title: "Broadcast Messages",
    Icon: HistoryRoundedIcon,
    route: "/broadcast-messages",
  },
];

export const MANAGE_PAGES: NavigationItems = [
  {
    id: "Accounts",
    title: "Corporations",
    Icon: AccountsIcon,
    route: "/accounts",
  },
  {
    id: "Pulses",
    title: "Devices",
    Icon: PulsesIcon,
    route: "/devices",
  },
  {
    id: "DeviceTypes",
    title: "Device Types",
    route: "/devices/types",
    Icon: DeviceTypeIcon,
  },
  {
    id: "DeviceConfig",
    title: "Device Config",
    route: "/devices/config",
    Icon: DeviceConfigIcon,
  },
  {
    id: "Users",
    title: "Users",
    Icon: UsersIcon,
    route: "/users",
  },
];

export const EXPLORE_PAGES: NavigationItems = [
  {
    id: "SensorQuality",
    title: "Sensor Quality",
    route: "/devices/sensor-quality",
    Icon: DiagnosticsIcon,
  },
  {
    id: "ModelAccuracy",
    title: "Model Accuracy",
    route: "/devices/model-accuracy",
    Icon: InsightsIcon,
  },
  {
    id: "TrainingLogs",
    title: "Training Logs",
    route: "/devices/training-logs",
    Icon: HistoryRoundedIcon,
  },
  {
    id: "DeviceAudit",
    title: "Devices Audit",
    route: "/devices/audit",
    Icon: ActivityIcon,
  },
  {
    id: "DeviceExplorer",
    title: "Telemetry Explorer",
    route: "/devices/explorer",
    Icon: ExplorerIcon,
  },
];

export default function canViewItem(permission: Permission, pageId: PageId) {
  const permissionTrimmed = permission.trim() as Permission; // For some reason, some users have an space at the end of the role! 🤦🏻‍♂️

  return PermissionsMap[permissionTrimmed].find((page) => page === pageId);
}
