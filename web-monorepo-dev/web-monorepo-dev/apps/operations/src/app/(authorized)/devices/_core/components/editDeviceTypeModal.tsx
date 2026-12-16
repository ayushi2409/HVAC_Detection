"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  SelectField,
  SelectItem,
  toast,
} from "@nclarity/ui";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { XMarkIcon } from "@heroicons/react/24/solid";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { create } from "zustand";

import { deviceTypesQueryKeys } from "../../types/_core/queryKeys";
import { DeviceTypesService } from "../../types/_core/service";
import { DeviceService } from "../services/client";
import { DeviceTableData } from "./columns";

type EditDeviceTypeModalState = {
  isOpen: boolean;
  device?: DeviceTableData;
  open: (device: DeviceTableData) => void;
  close: () => void;
};

export const useEditDeviceTypeModalStore = create<EditDeviceTypeModalState>(
  (set) => ({
    isOpen: false,
    device: undefined,
    open: (device: DeviceTableData) => set({ isOpen: true, device }),
    // Keep the last device around while the dialog animates closed —
    // clearing it immediately leaves the disabled Corporate SelectItem
    // with an empty-string value mid-transition, which Radix rejects.
    close: () => set({ isOpen: false }),
  }),
);

export const selectDeviceForTypeEdit = (row: DeviceTableData) => {
  useEditDeviceTypeModalStore.getState().open(row);
};

export function EditDeviceTypeModal({ onUpdated }: { onUpdated?: () => void }) {
  const { isOpen, device, close } = useEditDeviceTypeModalStore();
  const [typeId, setTypeId] = useState("");

  const deviceTypesQuery = useQuery({
    queryKey: deviceTypesQueryKeys.listAll,
    queryFn: DeviceTypesService.getDeviceTypes,
    enabled: isOpen,
  });

  useEffect(() => {
    if (device) {
      setTypeId(device.typeId);
    }
  }, [device]);

  const updateTypeMutation = useMutation({
    mutationFn: (params: { deviceId: string; typeId: string }) =>
      DeviceService.updateDeviceType(params.deviceId, params.typeId),
    onSuccess: () => {
      toast.success("Device type updated");
      onUpdated?.();
      close();
    },
    onError: () => {
      toast.error("Unable to update device type, please try again");
    },
  });

  const handleConfirm = () => {
    if (!device || !typeId) return;

    updateTypeMutation.mutate({ deviceId: device.id, typeId });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className="min-w-[420px] p-4">
        <DialogTitle className="-m-4 mb-4 flex items-center justify-between bg-gray-100 p-3">
          Edit Device Type
          <IconButton variant="outlined" onClick={close}>
            <XMarkIcon className="h-6 w-6" />
          </IconButton>
        </DialogTitle>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-700">Pulse:</span>
            <p className="m-0">{device?.deviceId}</p>
          </div>
          <SelectField
            className="!mb-0"
            label="Device Type"
            value={typeId}
            disabled={deviceTypesQuery.isLoading}
            onValueChange={setTypeId}
          >
            {deviceTypesQuery.data
              ? deviceTypesQuery.data
                  .filter((item) => item.id)
                  .map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))
              : null}
          </SelectField>

          <div className="mt-2 flex justify-end gap-2">
            <Button
              variant="outlined"
              disabled={updateTypeMutation.isLoading}
              onClick={close}
            >
              Cancel
            </Button>
            <Button
              variant="filled"
              className="w-20 justify-center"
              disabled={
                !typeId ||
                typeId === device?.typeId ||
                updateTypeMutation.isLoading
              }
              onClick={handleConfirm}
            >
              {updateTypeMutation.isLoading ? (
                <ArrowPathIcon aria-hidden className="h-4 w-4 animate-spin" />
              ) : (
                "Confirm"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
