import { EquipmentNote } from "@nclarityai/contracts";
import { DateTime } from "luxon";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

export const useNotesModalStore = create<{
  isOpen: boolean;
  note?: Partial<EquipmentNote>;
  onClose: () => void;
  setOpen: (isOpen: boolean, note?: Partial<EquipmentNote>) => void;
}>()(
  devtools((set) => ({
    isOpen: false,
    note: undefined,
    onClose: () => set({ isOpen: false, note: undefined }),
    setOpen: (isOpen, note) => set({ isOpen, note }),
  })),
);

export const useDigitalGaugesStore = create<{
  circuit: number;
  setCircuit: (circuit: number) => void;
}>()((set) => ({
  circuit: 1,
  setCircuit: (circuit) => set({ circuit }),
}));

export type TimeSelectorTimeRanges = "1h" | "1d" | "1w" | "custom";

export const useTimeSelectorStore = create<{
  bucket: string;
  startDate: DateTime;
  endDate: DateTime;
  setDatesAndBucket: (
    startDate: DateTime,
    endDate: DateTime,
    bucket: string,
    granularity: string,
  ) => void;
  granularity: string;
  timeRange: TimeSelectorTimeRanges;
  setTimeRange: (timeRange: TimeSelectorTimeRanges) => void;
  hasManualChange: boolean;
  setHasManualChange: (hasManualChange: boolean) => void;
}>()((set) => ({
  bucket: "devices_telemetry_5m",
  startDate: DateTime.now().minus({ days: 1 }),
  endDate: DateTime.now(),
  granularity: "5m",
  setDatesAndBucket: (startDate, endDate, bucket, granularity) =>
    set({ startDate, endDate, bucket, granularity }),
  timeRange: "1d",
  setTimeRange: (timeRange) => set({ timeRange }),
  hasManualChange: false,
  setHasManualChange: (hasManualChange) => set({ hasManualChange }),
}));
