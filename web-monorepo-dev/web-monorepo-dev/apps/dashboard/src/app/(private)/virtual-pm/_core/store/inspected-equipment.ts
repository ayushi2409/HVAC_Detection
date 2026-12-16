import { create } from "zustand";
import { persist } from "zustand/middleware";

import { SnapshotListItem } from "../types";

export type SnapshotPeriod = "DAILY" | "WEEKLY" | "MONTHLY";
export const enum VpmType {
  Cooling = "COOLING",
  Heating = "HEATING",
}

export type InspectedEquipmentStore = {
  inspectedEquipmentId?: string;
  currentInspectedIndex: number;
  snapShotPeriod: SnapshotPeriod;
  selectedSnapshot: number;
  snapshotsForExport: SnapshotListItem[];
  vpmType: VpmType;
};

export const useInspectedEquipmentStore = create<InspectedEquipmentStore>()(
  persist(
    (_set, _get) => ({
      inspectedEquipmentId: undefined,
      currentInspectedIndex: 0,
      snapShotPeriod: "DAILY",
      selectedSnapshot: -1,
      snapshotsForExport: [],
      vpmType: VpmType.Cooling,
    }),
    {
      name: "VpmInspectedEquipmentStore",
    },
  ),
);

export const initializeInspectedEquipmentStore = (
  initialState: InspectedEquipmentStore,
) => {
  useInspectedEquipmentStore.setState(initialState);

  return useInspectedEquipmentStore.getState();
};

export const setInspectedEquipmentId = (
  nextIndex: number,
  inspectedEquipmentId: string | undefined,
) => {
  useInspectedEquipmentStore.setState({
    inspectedEquipmentId,
    currentInspectedIndex: nextIndex,
    // -1 signals "no explicit navigation yet" — the viewer will resolve the
    // effective index (In Use snapshot when present, else the latest).
    selectedSnapshot: -1,
  });
};

export const setSnapshotPeriod = (value: SnapshotPeriod) => {
  useInspectedEquipmentStore.setState({
    snapShotPeriod: value,
  });
};

export const setSelectedSnapshot = (value: number) => {
  useInspectedEquipmentStore.setState({
    selectedSnapshot: value,
  });
};

export const setSnapShotsForExport = (arr: SnapshotListItem[]) => {
  useInspectedEquipmentStore.setState({
    snapshotsForExport: arr,
  });
};

export const setType = (value: VpmType) => {
  useInspectedEquipmentStore.setState({
    vpmType: value,
  });
};
