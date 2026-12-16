"use client";

import { Button, Tooltip } from "@nclarity/ui";
import React, { useState } from "react";

import type { DeviceWithEquipment } from "../../../../_core/services/client";
import { NetworkSettingsForm } from "../NetworkSettingsForm";
import { RemoteActionsModal } from "./RemoteActionsModal";
import { ForceConfigSyncAction } from "./actions/ForceConfigSyncAction";
import { NetworkConfigAction } from "./actions/NetworkConfigAction";
import { RebootAction } from "./actions/RebootAction";
import { UpgradeFirmwareAction } from "./actions/UpgradeFirmwareAction";
import {
  listRemoteActionsForDeviceType,
  remoteActionsDisabledReason,
} from "./rules";

type DeviceRemoteActionsProps = {
  device: DeviceWithEquipment;
};

type ModalView = "list" | "networkConfig";

export function DeviceRemoteActions({ device }: DeviceRemoteActionsProps) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<ModalView>("list");
  const typeName = device.type?.name;

  const disabledReason = remoteActionsDisabledReason(typeName);
  const actions = listRemoteActionsForDeviceType(typeName);

  const targetLabel = device.deviceId;

  const handleClose = () => {
    setOpen(false);
    setView("list");
  };

  const renderActionComponent = (actionId: string) => {
    switch (actionId) {
      case "reboot":
        return (
          <RebootAction key={actionId} device={device} onClose={handleClose} />
        );
      case "upgradeFirmware":
        return (
          <UpgradeFirmwareAction
            key={actionId}
            device={device}
            onClose={handleClose}
          />
        );
      case "forceConfigSync":
        return (
          <ForceConfigSyncAction
            key={actionId}
            device={device}
            onClose={handleClose}
          />
        );
      case "networkConfig":
        return (
          <NetworkConfigAction
            key={actionId}
            onSelect={() => setView("networkConfig")}
          />
        );
      default:
        return null;
    }
  };

  return disabledReason ? (
    <Tooltip title={disabledReason} fixedHeight={false}>
      <Button disabled type="button" variant="filled" size="small">
        Actions
      </Button>
    </Tooltip>
  ) : (
    <React.Fragment>
      <Button
        type="button"
        variant="filled"
        size="medium"
        onClick={() => setOpen(true)}
      >
        Actions
      </Button>
      <RemoteActionsModal
        open={open}
        targetLabel={targetLabel}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);

          if (!nextOpen) {
            setView("list");
          }
        }}
      >
        {view === "networkConfig" ? (
          <NetworkSettingsForm
            deviceId={device.deviceId}
            onCancel={() => setView("list")}
            onSubmit={() => setView("list")}
          />
        ) : (
          actions.map((action) => renderActionComponent(action.id))
        )}
      </RemoteActionsModal>
    </React.Fragment>
  );
}
