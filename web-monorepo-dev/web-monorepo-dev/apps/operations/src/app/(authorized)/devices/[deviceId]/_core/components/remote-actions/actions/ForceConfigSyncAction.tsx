"use client";

import { ArrowPathIcon } from "@heroicons/react/24/outline";

import type { DeviceWithEquipment } from "../../../../../_core/services/client";
import { ActionCardButton } from "../ActionCard";

type ForceConfigSyncActionProps = {
  device: DeviceWithEquipment;
  onClose: () => void;
};

export function ForceConfigSyncAction({
  device,
  onClose,
}: ForceConfigSyncActionProps) {
  const handleSync = () => {
    console.log("Forcing config sync for device:", device.deviceId);
    onClose();
  };

  return (
    <ActionCardButton
      icon={<ArrowPathIcon aria-hidden className="h-5 w-5" />}
      action={{
        id: "forceConfigSync",
        title: "Force Config Sync",
        description:
          "Pushes the latest cloud configuration to the device immediately.",
      }}
      onClick={handleSync}
    />
  );
}
