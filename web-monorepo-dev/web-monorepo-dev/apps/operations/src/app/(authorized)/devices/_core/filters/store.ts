import { Building } from "@nclarityai/contracts";
import { StoreApi, UseBoundStore, create } from "zustand";

import { AccountAttributes } from "@/app/(authorized)/accounts/_core/service";

export type BuildingFiltersState = {
  selectedCorporation?: AccountAttributes;
  selectedBuilding?: Building;
  // Stored as "YYYY-MM-DD" strings (native date input format).
  startDate?: string;
  endDate?: string;
  setSelectedCorporation: (corporation?: AccountAttributes) => void;
  setSelectedBuilding: (building?: Building) => void;
  setStartDate: (startDate?: string) => void;
  setEndDate: (endDate?: string) => void;
};

export type BuildingFiltersStore = UseBoundStore<
  StoreApi<BuildingFiltersState>
>;

// Local "YYYY-MM-DD" for the native date input (avoids UTC off-by-one).
export function getTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function selectIsRangeOutOfOrder(state: BuildingFiltersState): boolean {
  const { startDate, endDate } = state;

  return Boolean(startDate && endDate && startDate > endDate);
}

export function selectIsDateRangeReady(state: BuildingFiltersState): boolean {
  const { startDate, endDate } = state;

  if (!startDate && !endDate) {
    return true;
  }

  if (!startDate || !endDate) {
    return false;
  }

  return !selectIsRangeOutOfOrder(state);
}

export function createBuildingFiltersStore(): BuildingFiltersStore {
  return create<BuildingFiltersState>()((set) => ({
    startDate: getTodayDate(),
    endDate: getTodayDate(),
    setSelectedCorporation: (corporation) => {
      set({ selectedCorporation: corporation });
    },
    setSelectedBuilding: (building) => {
      set({ selectedBuilding: building });
    },
    setStartDate: (startDate) => {
      set({ startDate: startDate || undefined });
    },
    setEndDate: (endDate) => {
      set({ endDate: endDate || undefined });
    },
  }));
}
