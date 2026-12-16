import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { BuildOpsJob, VpmSessionState } from "../types/vpm-session";

type SelectedSnapshot = {
  equipmentId: string;
  vpmSnapshotId: string;
};

export const useVpmSessionStore = create<VpmSessionState>()(
  persist(
    (set) => ({
      activeBuildingId: null,
      activeBuildOpsJob: null,
      selectedSnapshots: [],

      toggleSnapshotSelection: (snapshot: SelectedSnapshot) =>
        set((state) => {
          const alreadySelected = state.selectedSnapshots.some(
            (s) =>
              s.equipmentId === snapshot.equipmentId &&
              s.vpmSnapshotId === snapshot.vpmSnapshotId,
          );

          if (alreadySelected) {
            return {
              selectedSnapshots: state.selectedSnapshots.filter(
                (s) =>
                  !(
                    s.equipmentId === snapshot.equipmentId &&
                    s.vpmSnapshotId === snapshot.vpmSnapshotId
                  ),
              ),
            };
          }

          // only one snapshot per equipment
          return {
            selectedSnapshots: [
              ...state.selectedSnapshots.filter(
                (s) => s.equipmentId !== snapshot.equipmentId,
              ),
              snapshot,
            ],
          };
        }),

      setActiveBuildOpsJob: (buildingId: string, job: BuildOpsJob | null) =>
        set({
          activeBuildOpsJob: job ? { buildingId, job } : null,
        }),

      setActiveBuildingId: (id: string) => set({ activeBuildingId: id }),

      clearSession: () =>
        set({
          activeBuildOpsJob: null,
          selectedSnapshots: [],
        }),
    }),
    {
      name: "vpm-session-store",
    },
  ),
);
