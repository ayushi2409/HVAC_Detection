export type RemoteActionId =
  | "forceConfigSync"
  | "reboot"
  | "networkConfig"
  | "upgradeFirmware";

export type RemoteActionItem = {
  id: RemoteActionId;
  title: string;
  description: string;
  highImpact?: boolean;
};

export const REMOTE_ACTION_DEFINITIONS: Record<
  RemoteActionId,
  RemoteActionItem
> = {
  forceConfigSync: {
    id: "forceConfigSync",
    title: "Force Config Sync",
    description:
      "Pushes the latest cloud configuration to the device immediately.",
  },
  reboot: {
    id: "reboot",
    title: "Reboot Device",
    description:
      "Restarts the main controller. Telemetry will be lost for ~2 minutes.",
  },
  networkConfig: {
    id: "networkConfig",
    title: "Network Config",
    description: "Network Config",
  },
  upgradeFirmware: {
    id: "upgradeFirmware",
    title: "Upgrade Firmware",
    description:
      "Updates device to latest stable build. Requires steady connection.",
    highImpact: true,
  },
};
