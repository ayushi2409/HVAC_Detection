import { determineBucket } from "@nclarity/shared";
import type { GridApi } from "ag-grid-community";
import { DateTime } from "luxon";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type TimeSelectorTimeRanges = "1h" | "1d" | "1w" | "custom";

export type TelemetryViewMode = "table" | "chart";

export type TelemetryStore = {
  search: string;
  selectedMeasureIds: string[];
  setSearch: (search: string) => void;
  toggleMeasure: (key: string) => void;

  telemetryViewMode: TelemetryViewMode;
  setTelemetryViewMode: (mode: TelemetryViewMode) => void;

  bucket: string;
  startDate: DateTime;
  endDate: DateTime;
  granularity: string;
  timeRange: TimeSelectorTimeRanges;
  setDatesAndBucket: (
    startDate: DateTime,
    endDate: DateTime,
    bucket: string,
    granularity: string,
  ) => void;
  setTimeRange: (timeRange: TimeSelectorTimeRanges) => void;

  telemetryHistoryGridApi: GridApi | null;
  setTelemetryHistoryGridApi: (api: GridApi | null) => void;
};

function toggleMeasureId(ids: string[], key: string): string[] {
  const next = new Set(ids);

  if (next.has(key)) {
    next.delete(key);
  } else {
    next.add(key);
  }

  return Array.from(next);
}

function createTelemetryState(
  set: (
    partial:
      | Partial<TelemetryStore>
      | ((state: TelemetryStore) => Partial<TelemetryStore>),
  ) => void,
): TelemetryStore {
  return {
    search: "",
    selectedMeasureIds: [],

    bucket: "devices_telemetry",
    startDate: DateTime.now().minus({ hours: 1 }),
    endDate: DateTime.now(),
    granularity: "1m",
    timeRange: "1h",

    setSearch: (search: string) => {
      set({ search });
    },

    telemetryViewMode: "table",
    setTelemetryViewMode: (telemetryViewMode) => set({ telemetryViewMode }),

    toggleMeasure: (key: string) => {
      set((state: TelemetryStore) => ({
        selectedMeasureIds: toggleMeasureId(state.selectedMeasureIds, key),
      }));
    },

    setDatesAndBucket: (
      startDate: DateTime,
      endDate: DateTime,
      bucket: string,
      granularity: string,
    ) => set({ startDate, endDate, bucket, granularity }),

    setTimeRange: (timeRange: TimeSelectorTimeRanges) => set({ timeRange }),

    telemetryHistoryGridApi: null,
    setTelemetryHistoryGridApi: (telemetryHistoryGridApi) =>
      set({ telemetryHistoryGridApi }),
  };
}

function createPersistConfig() {
  const STORAGE_KEY = "telemetry-sidebar-selected";

  return {
    name: STORAGE_KEY,
    version: 3,

    partialize: (state: TelemetryStore) => ({
      selectedMeasureIds: state.selectedMeasureIds,
    }),

    storage: createJSONStorage(() => localStorage),
  };
}

export const useTelemetryStore = create<TelemetryStore>()(
  persist(createTelemetryState, createPersistConfig()),
);

export function setDatesAndRange(
  startDate: DateTime,
  endDate: DateTime,
  timeRange: TimeSelectorTimeRanges,
) {
  const diff = endDate.diff(startDate, ["days", "hours"]);
  const { bucket, granularity } = determineBucket(diff);

  useTelemetryStore.setState({
    ...useTelemetryStore.getState(),
    startDate,
    endDate,
    timeRange,
    bucket,
    granularity,
  });
}
