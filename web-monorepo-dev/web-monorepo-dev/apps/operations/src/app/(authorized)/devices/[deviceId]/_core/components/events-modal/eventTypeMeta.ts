import {
  ArrowUpCircleIcon,
  CheckCircleIcon,
  Cog6ToothIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassCircleIcon,
  SignalIcon,
  XCircleIcon,
} from "@heroicons/react/24/solid";
import type { ElementType } from "react";

import type {
  DeviceEventSeverity,
  DeviceEventType,
} from "../../../../_core/services/client";

export type EventTypeMeta = {
  icon: ElementType;
  colorClass: string;
};

const EVENT_TYPE_META: Record<DeviceEventType, EventTypeMeta> = {
  Reboot: { icon: CheckCircleIcon, colorClass: "text-green-600" },
  FirmwareUpdate: { icon: ArrowUpCircleIcon, colorClass: "text-blue-600" },
  Offline: { icon: XCircleIcon, colorClass: "text-red-600" },
  ConfigSync: { icon: Cog6ToothIcon, colorClass: "text-gray-500" },
  Online: { icon: CheckCircleIcon, colorClass: "text-green-600" },
  Alert: { icon: ExclamationTriangleIcon, colorClass: "text-amber-600" },
  NetworkChange: { icon: SignalIcon, colorClass: "text-blue-600" },
  Error: { icon: ExclamationCircleIcon, colorClass: "text-red-600" },
  Discovered: {
    icon: MagnifyingGlassCircleIcon,
    colorClass: "text-gray-500",
  },
};

export function getEventTypeMeta(type: DeviceEventType): EventTypeMeta {
  return EVENT_TYPE_META[type];
}

export const EVENT_SEVERITY_BADGE_COLOR: Record<
  DeviceEventSeverity,
  "zinc" | "amber" | "red" | "red-accent"
> = {
  Info: "zinc",
  Warning: "amber",
  Error: "red",
  Critical: "red-accent",
};
