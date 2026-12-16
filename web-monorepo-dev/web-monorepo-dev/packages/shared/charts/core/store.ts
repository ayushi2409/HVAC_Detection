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

export type TableRecord = Record<string, number | string | boolean | null>;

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

export const setDates = (startDate: DateTime, endDate: DateTime) => {
  useTimeSelectorStore.setState({
    ...useTimeSelectorStore.getState(),
    startDate,
    endDate,
    timeRange: "custom",
  });
};

export const setDatesAndRange = (
  startDate: DateTime,
  endDate: DateTime,
  timeRange: TimeSelectorTimeRanges,
) => {
  useTimeSelectorStore.setState({
    ...useTimeSelectorStore.getState(),
    startDate,
    endDate,
    timeRange,
  });
};

export function determineBucket(diff: { hours: number; days: number }) {
  if (diff.days === 0 && diff.hours < 12) {
    return { bucket: "devices_telemetry", granularity: "1m" };
  }
  if (
    (diff.days === 0 && diff.hours >= 12) ||
    (diff.days === 1 && diff.hours <= 2)
  ) {
    return { bucket: "devices_telemetry_5m", granularity: "5m" };
  }
  if (diff.days >= 1 && diff.days < 4) {
    return { bucket: "devices_telemetry_10m", granularity: "10m" };
  }
  if (diff.days >= 4 && diff.days <= 8) {
    return { bucket: "devices_telemetry_15m", granularity: "15m" };
  }

  return { bucket: "devices_telemetry_1h", granularity: "1h" };
}

export function shiftTimeRange(
  startDate: DateTime,
  endDate: DateTime,
  direction: "backward" | "forward",
) {
  const elapsedTime = endDate.diff(startDate, ["days", "hours"]);

  const newStartDate =
    direction === "backward"
      ? DateTime.fromISO(startDate.minus(elapsedTime).toISO())
      : DateTime.fromISO(startDate.plus(elapsedTime).toISO());

  const newEndDate =
    direction === "backward"
      ? DateTime.fromISO(endDate.minus(elapsedTime).toISO())
      : DateTime.fromISO(endDate.plus(elapsedTime).toISO());

  const diff = newEndDate.diff(newStartDate, ["days", "hours"]);

  const bucket = determineBucket({
    hours: parseInt(diff?.hours.toFixed(2)),
    days: diff.days,
  });

  return {
    newStartDate,
    newEndDate,
    bucket: bucket.bucket,
    granularity: bucket.granularity,
  };
}
