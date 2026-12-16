/* eslint-disable import/no-unresolved */
"use client";

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
  SelectField,
  SelectItem,
} from "@nclarity/ui";
import { ExclamationTriangleIcon } from "@heroicons/react/24/solid";
import { Fragment, useState } from "react";

import { useGetAllCorporationsQuery } from "@/core/queries/useGetAllAccounts.queries";
import { DeviceTableData } from "./columns";

type AllocateDevicesModalProps = {
  open: boolean;
  devices: DeviceTableData[];
  isConfirmLoading: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (readyDeviceIds: string[], corporateId: number) => void;
};

export function AllocateDevicesModal({
  open,
  devices,
  isConfirmLoading,
  onOpenChange,
  onConfirm,
}: AllocateDevicesModalProps) {
  const [corporateId, setCorporateId] = useState<string>("");
  const corporationsQuery = useGetAllCorporationsQuery(open);

  const blockedDevices = devices.filter((device) => device.equipmentId);
  const readyDevices = devices.filter((device) => !device.equipmentId);
  const isFullyBlocked = devices.length > 0 && readyDevices.length === 0;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setCorporateId("");
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <div className="relative flex items-center justify-between bg-white px-4 py-3">
          <DialogTitle className=" text-lg font-medium leading-none tracking-[-0.02em]">
            {isFullyBlocked
              ? "Selected Devices can not be allocated"
              : "Allocate selected devices to a corporation"}
          </DialogTitle>

          <DialogClose />
        </div>

        <div className="flex flex-col gap-2 p-4">
          {isFullyBlocked ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-red-800">
              <div className="flex flex-col items-center gap-2">
                <ExclamationTriangleIcon className="w-19 h-16 text-red-600" />
                <p className="text-left">
                  None of the selected devices can be allocated — they&apos;re
                  all already linked to equipment. Unlink them first, then try
                  again.
                </p>
              </div>
            </div>
          ) : (
            <Fragment>
              {blockedDevices.length > 0 ? (
                <div className="flex flex-col gap-1 rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
                  <p className="m-0 font-semibold">
                    {blockedDevices.length} device
                    {blockedDevices.length === 1 ? "" : "s"} can&apos;t be
                    allocated yet — already linked to equipment.
                  </p>
                  <p className="m-0">
                    Unlink {blockedDevices.length === 1 ? "it" : "them"} first,
                    or proceed with the ready device
                    {readyDevices.length === 1 ? "" : "s"} below.
                  </p>
                  <p className="m-0">
                    <span className="font-semibold">Blocked:</span>{" "}
                    {blockedDevices.map((device) => device.deviceId).join(", ")}
                  </p>
                </div>
              ) : null}
              <p className="mb-0 max-h-24 overflow-y-auto text-left text-sm">
                <span className="font-semibold">
                  Devices ready to be allocated:
                </span>{" "}
                {readyDevices.map((device) => device.deviceId).join(", ")}
              </p>
              <SelectField
                isFullWidth
                required
                fieldSize="small"
                name="corporateId"
                label="Select Corporate"
                margin="dense"
                className=" h-10 rounded-lg border-[1.5px] py-2"
                value={corporateId}
                onValueChange={setCorporateId}
              >
                {corporationsQuery.data
                  ? corporationsQuery.data.map((item) => (
                      <SelectItem key={item.id} value={`${item.id}`}>
                        {item.companyName}
                      </SelectItem>
                    ))
                  : null}
              </SelectField>
            </Fragment>
          )}
        </div>

        <DialogFooter className="p-4">
          {isFullyBlocked ? (
            <Button onClick={() => handleOpenChange(false)}>Okay</Button>
          ) : (
            <div className="flex w-full justify-between">
              <Button
                variant="outlined"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                disabled={!corporateId || isConfirmLoading}
                onClick={() =>
                  onConfirm(
                    readyDevices.map((device) => device.deviceId),
                    Number(corporateId),
                  )
                }
              >
                Allocate {readyDevices.length} Device
                {readyDevices.length === 1 ? "" : "s"}
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
