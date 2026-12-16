"use client";

import { Button, Dialog, DialogContent, LiveIcon } from "@nclarity/ui";
import { Fragment, useState } from "react";

import { isPulse2Series } from "@/app/(authorized)/devices/[deviceId]/_core/components/remote-actions/rules";
import { TerminalDialog } from "./terminal-dialog";

export function LiveTerminalButton({
  deviceId,
  deviceTypeName,
}: {
  deviceId: string;
  deviceTypeName: string;
}) {
  const [open, setOpen] = useState(false);
  const disabled = !isPulse2Series(deviceTypeName);

  return (
    <Fragment>
      <div
        title={
          disabled
            ? "Live Terminal is not available for this device type"
            : undefined
        }
      >
        <Button
          className="font-normal"
          size="medium"
          variant="secondary"
          disabled={disabled}
          onClick={() => !disabled && setOpen(true)}
        >
          <LiveIcon className="h-4 w-4" />
          Live Terminal
        </Button>
      </div>
      <Dialog open={open} onOpenChange={(newOpen) => setOpen(newOpen)}>
        <DialogContent className="my-4 flex max-h-[90vh] max-w-screen-lg flex-col overflow-y-hidden p-0">
          <TerminalDialog
            deviceId={deviceId}
            deviceTypeName={deviceTypeName}
            onClose={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </Fragment>
  );
}
