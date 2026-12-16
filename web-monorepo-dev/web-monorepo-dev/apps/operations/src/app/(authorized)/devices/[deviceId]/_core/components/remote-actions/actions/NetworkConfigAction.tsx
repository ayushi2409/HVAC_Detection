"use client";

import { SignalIcon } from "@heroicons/react/24/outline";

import { ActionCardButton } from "../ActionCard";

type NetworkConfigActionProps = {
  onSelect: () => void;
};

export function NetworkConfigAction({ onSelect }: NetworkConfigActionProps) {
  return (
    <ActionCardButton
      icon={<SignalIcon aria-hidden className="h-5 w-5" />}
      action={{
        id: "networkConfig",
        title: "Update Network Settings",
        description: "Configure IP, subnet, gateway, and DNS for this device.",
      }}
      onClick={onSelect}
    />
  );
}
