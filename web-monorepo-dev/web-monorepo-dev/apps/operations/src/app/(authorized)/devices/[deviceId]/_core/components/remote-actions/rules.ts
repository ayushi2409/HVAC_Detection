import {
  REMOTE_ACTION_DEFINITIONS,
  type RemoteActionId,
  type RemoteActionItem,
} from "./definitions";

const UNSUPPORTED_REMOTE_ACTIONS_TYPE_NAMES = new Set([
  "AAON",
  "BACnet Edge Controller",
]);

function isPulse1Series(typeName: string): boolean {
  const n = typeName.toLowerCase();

  return n.includes("u700") || n.includes("u800");
}

export function isPulse2Series(typeName: string): boolean {
  const n = typeName.toLowerCase();

  return (
    n.includes("u11") ||
    n.includes("u15") ||
    n.includes("u16") ||
    n.includes("c11")
  );
}

export function remoteActionsDisabledReason(
  typeName: string,
): string | undefined {
  if (!typeName) {
    return undefined;
  }

  if (UNSUPPORTED_REMOTE_ACTIONS_TYPE_NAMES.has(typeName)) {
    return "Device actions are not supported for AAON and BACnet devices. Firmware and management for these devices is handled externally.";
  }

  return undefined;
}

function pickActions(ids: RemoteActionId[]): RemoteActionItem[] {
  return ids.map((id) => REMOTE_ACTION_DEFINITIONS[id]);
}

export function listRemoteActionsForDeviceType(
  typeName: string,
): RemoteActionItem[] {
  if (remoteActionsDisabledReason(typeName)) {
    return [];
  }

  if (!typeName) {
    return pickActions(["reboot", "upgradeFirmware"]);
  }

  if (isPulse1Series(typeName)) {
    return pickActions(["reboot", "upgradeFirmware"]);
  }

  // Network Config is IoT Hub (Pulse 2.0) only — IoT Central devices (Pulse
  // 1 series, checked above) and any unrecognized type don't support it.
  const baseActions: RemoteActionId[] = [
    "forceConfigSync",
    "reboot",
    "upgradeFirmware",
  ];

  return pickActions(
    isPulse2Series(typeName) ? [...baseActions, "networkConfig"] : baseActions,
  );
}
