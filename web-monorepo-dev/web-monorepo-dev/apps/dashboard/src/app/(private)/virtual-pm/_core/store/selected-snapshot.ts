import { create } from "zustand";

export type SelectedSnapshotStore = {
  selectedSnapshotId?: string;
  setSelectedSnapshot: (value?: string) => void;
  resetOptions: () => void;
};

export const useSelectedSnapshotStore = create<SelectedSnapshotStore>(
  (set) => ({
    selectedSnapshotId: undefined,
    setSelectedSnapshot: (value) => {
      set({ selectedSnapshotId: value });
    },
    resetOptions: () => {
      set({
        selectedSnapshotId: undefined,
      });
    },
  }),
);

export const setSelectedSnapshotId = (value?: string) => {
  useSelectedSnapshotStore.setState({
    selectedSnapshotId: value,
  });
};

export const resetSelectedSnapshot = () => {
  useSelectedSnapshotStore.setState({
    selectedSnapshotId: undefined,
  });
};

export const useSelectedSnapshotId = () => {
  return useSelectedSnapshotStore((state) => state.selectedSnapshotId);
};
