"use client";

import { Button, Dialog, DialogContent } from "@nclarity/ui";
import { BellIcon } from "@heroicons/react/24/outline";
import { Fragment, useState } from "react";

import type { DeviceWithEquipment } from "../../../../_core/services/client";
import { DeviceEventsDialog } from "./device-events-dialog";

export function DeviceEventsButton({
  device,
}: {
  device: DeviceWithEquipment;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Fragment>
      <Button variant="secondary" size="medium" onClick={() => setOpen(true)}>
        <BellIcon className="h-4 w-4" />
        Device Events
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex flex-col overflow-y-hidden rounded-3xl p-6">
          <DeviceEventsDialog
            deviceId={device.deviceId}
            onClose={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </Fragment>
  );
}
