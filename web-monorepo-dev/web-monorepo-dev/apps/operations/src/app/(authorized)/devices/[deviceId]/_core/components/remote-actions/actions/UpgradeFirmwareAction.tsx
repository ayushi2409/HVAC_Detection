"use client";

import { ArrowUpCircleIcon } from "@heroicons/react/24/outline";

import type { DeviceWithEquipment } from "../../../../../_core/services/client";
import { ActionCardButton } from "../ActionCard";

type UpgradeFirmwareActionProps = {
  device: DeviceWithEquipment;
  onClose: () => void;
};

export function UpgradeFirmwareAction({
  device,
  onClose,
}: UpgradeFirmwareActionProps) {
  const handleUpgrade = async () => {
    console.log("Upgrading firmware for device:", device.deviceId);
    onClose();
  };

  return (
    <ActionCardButton
      icon={<ArrowUpCircleIcon aria-hidden className="h-5 w-5" />}
      action={{
        id: "upgradeFirmware",
        title: "Upgrade Firmware",
        description:
          "Updates device to latest stable build . Requires steady connection.",
        highImpact: true,
      }}
      onClick={handleUpgrade}
    />
  );
}
