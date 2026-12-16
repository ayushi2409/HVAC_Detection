import { create } from "zustand";
import { persist } from "zustand/middleware";

import { GetEquipmentResponseData } from "@/app/(private)/equipment/_core/service.client";
import { SnapshotListItem } from "../types";

export type ExportListStore = {
  snapshotsForExport: SnapshotListItem[];
  inspectedEquipmentInfo?: GetEquipmentResponseData;
  exportId: string;
  snapshotIds: string[];
  showWarning: boolean;
};

export const useExportListStore = create<ExportListStore>()(
  persist(
    (_set, _get) => ({
      snapshotsForExport: [],
      inspectedEquipmentInfo: undefined,
      exportId: "",
      snapshotIds: [],
      showWarning: false,
    }),
    {
      name: "ExportListStore",
    },
  ),
);

export const setSnapShotsForExport = (arr: SnapshotListItem[]) => {
  useExportListStore.setState({
    snapshotsForExport: arr,
  });
};

export const setInspectedEquipmentInfo = (data: GetEquipmentResponseData) => {
  useExportListStore.setState({
    inspectedEquipmentInfo: data,
  });
};

export const setExportId = (id: string) => {
  useExportListStore.setState({
    exportId: id,
  });
};

export const setSnapshotIds = (ids: string[]) => {
  useExportListStore.setState({
    snapshotIds: [...new Set(ids)], // Ensure no duplicates
  });
};

export const addSnapshotId = (id: string) => {
  useExportListStore.setState((state) => ({
    snapshotIds: [...new Set([...state.snapshotIds, id])],
  }));
};

export const removeSnapshotId = (id: string) => {
  useExportListStore.setState((state) => ({
    snapshotIds: state.snapshotIds.filter((snapId) => snapId !== id),
  }));
};

export const resetExportList = () => {
  useExportListStore.setState({
    snapshotsForExport: [],
    exportId: "",
    snapshotIds: [],
    showWarning: false,
  });
};

export const setShowWarning = (show: boolean) => {
  useExportListStore.setState({
    showWarning: show,
  });
};
