import { Building } from "@nclarityai/contracts";
import { create } from "zustand";

import { AccountAttributes } from "@/app/(authorized)/accounts/_core/service";

export type DeviceAuditStore = {
  selectedCorporation?: AccountAttributes;
  selectedBuilding?: Building;
  setSelectedCorporation: (corporation?: AccountAttributes) => void;
  setSelectedBuilding: (building?: Building) => void;
  resetOptions: () => void;
};

export const useDeviceAuditStore = create<DeviceAuditStore>()((set) => ({
  selectedBuilding: undefined,
  selectedCorporation: undefined,
  setSelectedCorporation: (corporation) => {
    set({ selectedCorporation: corporation });
  },
  setSelectedBuilding: (building) => {
    set({ selectedBuilding: building });
  },
  resetOptions: () => {
    set({
      selectedBuilding: undefined,
      selectedCorporation: undefined,
    });
  },
}));
