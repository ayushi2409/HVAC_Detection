import { create } from "zustand";

import { DeviceTableData } from "@/app/(authorized)/devices/_core/components/columns";

type MarkedToDeleteDevice =
  | {
      shouldDelete: false;
    }
  | {
      shouldDelete: true;
      row: DeviceTableData;
    };

export const useDeleteDeviceStore = create<MarkedToDeleteDevice>()(() => ({
  shouldDelete: false,
}));

export const markDeviceToDelete = (row: DeviceTableData) => {
  useDeleteDeviceStore.setState({ shouldDelete: true, row });
};

export const unmarkDeviceToDelete = () => {
  useDeleteDeviceStore.setState({ shouldDelete: false });
};
