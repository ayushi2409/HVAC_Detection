import { create } from "zustand";

type DevicesSearchState = {
  quickFilterText: string;
  setQuickFilterText: (value: string) => void;
};

const store = create<DevicesSearchState>()((set) => ({
  quickFilterText: "",
  setQuickFilterText: (value) => set({ quickFilterText: value }),
}));

export const useDevicesSearchStore = store;
