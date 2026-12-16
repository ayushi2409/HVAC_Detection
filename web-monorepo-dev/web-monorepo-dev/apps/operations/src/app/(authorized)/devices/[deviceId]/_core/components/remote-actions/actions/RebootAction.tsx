"use client";

import { ArrowUturnLeftIcon } from "@heroicons/react/24/outline";

import type { DeviceWithEquipment } from "../../../../../_core/services/client";
import { ActionCardButton } from "../ActionCard";

type RebootActionProps = {
  device: DeviceWithEquipment;
  onClose: () => void;
};

export function RebootAction({ device, onClose }: RebootActionProps) {
  const handleReboot = async () => {
    console.log("Rebooting device:", device.deviceId);
    onClose();
  };

  return (
    <ActionCardButton
      icon={<ArrowUturnLeftIcon aria-hidden className="h-5 w-5" />}
      action={{
        id: "reboot",
        title: "Reboot Device",
        description:
          "Restarts the main controller. Telemetry will be lost for ~2 minutes.",
      }}
      onClick={handleReboot}
    />
  );
}
