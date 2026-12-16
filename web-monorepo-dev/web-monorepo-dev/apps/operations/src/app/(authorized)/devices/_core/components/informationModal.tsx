"use client";

import {
  ClipboardTextField,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
} from "@nclarity/ui";
import { ExclamationTriangleIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { useQuery } from "@tanstack/react-query";
import { Fragment } from "react";
import { create } from "zustand";

import { DeviceService } from "../services/client";
import { DeviceTableData } from "./columns";
import { CredentialSkeleton } from "./credentialsSkeleton";

type DeviceInfoModalState = {
  isOpen: boolean;
  device?: DeviceTableData;
  open: (device: DeviceTableData) => void;
  close: () => void;
};

export const useDeviceInfoModalStore = create<DeviceInfoModalState>((set) => ({
  isOpen: false,
  device: undefined,
  open: (device: DeviceTableData) => set({ isOpen: true, device }),
  close: () => set({ isOpen: false, device: undefined }),
}));

export const selectDevice = (row: DeviceTableData) => {
  useDeviceInfoModalStore.getState().open(row);
};

export function DeviceCredentialsModal({
  device: deviceProp,
  onClose: onCloseProp,
}: {
  device?: DeviceTableData;
  onClose?: () => void;
}) {
  const store = useDeviceInfoModalStore();
  const isOpen = deviceProp ? true : store.isOpen;
  const device = deviceProp ?? store.device;
  const close = onCloseProp ?? store.close;

  const credentialsQuery = useQuery({
    queryKey: ["device-credentials", device?.deviceId],
    queryFn: () => DeviceService.getDeviceCredentials(device?.deviceId ?? ""),
    enabled: isOpen && !!device?.deviceId,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-h-[600px] min-w-[500px] p-4">
        <DialogTitle className="-m-4 flex items-center justify-between bg-gray-200 p-4">
          Device Credentials
          <IconButton variant="outlined" onClick={close}>
            <XMarkIcon className="h-6 w-6" />
          </IconButton>
        </DialogTitle>

        <div className="flex flex-col gap-4 p-4">
          {credentialsQuery.isLoading ? <CredentialSkeleton /> : null}

          {!credentialsQuery.isLoading && credentialsQuery.isError ? (
            <div className="flex flex-col items-center justify-center gap-2 p-4 text-center text-red-500">
              <ExclamationTriangleIcon className="h-6 w-6" />
              <p>Could not retrieve credentials for this device.</p>
            </div>
          ) : null}

          {!credentialsQuery.isLoading &&
          !credentialsQuery.isError &&
          credentialsQuery.data ? (
            <Fragment>
              <CredentialItem
                label="Scope ID"
                value={credentialsQuery.data.idScope}
              />
              <CredentialItem
                label="Primary Key"
                value={credentialsQuery.data.symmetricKey.primaryKey}
              />
              <CredentialItem
                label="Secondary Key"
                value={credentialsQuery.data.symmetricKey.secondaryKey}
              />
            </Fragment>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CredentialItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-700">{label}</span>
      </div>
      <ClipboardTextField value={value} />
    </div>
  );
}
