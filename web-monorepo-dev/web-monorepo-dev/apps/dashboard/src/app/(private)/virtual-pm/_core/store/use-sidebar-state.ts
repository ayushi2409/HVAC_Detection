import { create } from "zustand";

export type RepairsView = "list" | "create-repair" | "detail" | "create-task";

type SidebarState = {
  repairsView: RepairsView;
  selectedRepairId: string | null;
  editingRepairId: string | null;
  editingTaskId: string | null;
  listScrollTop: number;
  isRepairFormDirty: boolean;

  openCreateRepair: () => void;
  openEditRepair: (repairId: string) => void;
  openRepairDetail: (id: string, scrollTop: number) => void;
  openCreateTask: () => void;
  openEditTask: (taskId: string) => void;
  backToList: () => void;
  backToDetail: () => void;
  setRepairFormDirty: (dirty: boolean) => void;
};

export const useSidebarState = create<SidebarState>((set) => ({
  repairsView: "list",
  selectedRepairId: null,
  editingRepairId: null,
  editingTaskId: null,
  listScrollTop: 0,
  isRepairFormDirty: false,

  // Every navigation that opens or leaves a form view resets
  // `isRepairFormDirty` to false. The form mounts fresh (pristine) on open,
  // and once it unmounts there's no form to be dirty about. This keeps the
  // flag in sync with form lifecycle without coupling to form internals.
  openCreateRepair: () =>
    set({
      repairsView: "create-repair",
      editingRepairId: null,
      isRepairFormDirty: false,
    }),
  openEditRepair: (repairId) =>
    set({
      repairsView: "create-repair",
      editingRepairId: repairId,
      isRepairFormDirty: false,
    }),
  openRepairDetail: (id, scrollTop) =>
    set({
      repairsView: "detail",
      selectedRepairId: id,
      listScrollTop: scrollTop,
      isRepairFormDirty: false,
    }),
  openCreateTask: () =>
    set({
      repairsView: "create-task",
      editingTaskId: null,
      isRepairFormDirty: false,
    }),
  openEditTask: (taskId) =>
    set({
      repairsView: "create-task",
      editingTaskId: taskId,
      isRepairFormDirty: false,
    }),
  backToList: () =>
    set({
      repairsView: "list",
      selectedRepairId: null,
      editingRepairId: null,
      editingTaskId: null,
      isRepairFormDirty: false,
    }),
  backToDetail: () =>
    set({
      repairsView: "detail",
      editingTaskId: null,
      isRepairFormDirty: false,
    }),
  setRepairFormDirty: (dirty) => set({ isRepairFormDirty: dirty }),
}));
