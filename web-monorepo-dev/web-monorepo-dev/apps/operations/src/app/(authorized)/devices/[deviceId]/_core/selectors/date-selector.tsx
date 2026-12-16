"use client";

import {
  Button,
  Calendar,
  PopoverContent,
  TextButton,
  TextField,
} from "@nclarity/ui";
import { DateTime } from "luxon";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import { useTelemetryStore } from "../store/telemetry";

/** Matches react-day-picker `DateRange` (not imported to avoid a direct dependency). */
type PickerDateRange = {
  from?: Date | undefined;
  to?: Date | undefined;
};

const MAX_RANGE_MS = 30 * 24 * 60 * 60 * 1000;

function firstValid(...candidates: (DateTime | undefined)[]): DateTime {
  const found = candidates.find((candidate) => candidate?.isValid === true);

  return found ?? DateTime.now();
}

function endOfToday(): Date {
  return DateTime.now().endOf("day").toJSDate();
}

function parseTimeParts(value: string): { hour: number; minute: number } {
  const [h, m] = value.split(":").map((part) => parseInt(part, 10));

  return {
    hour: Number.isFinite(h) ? h : 0,
    minute: Number.isFinite(m) ? m : 0,
  };
}

function combineDateAndTime(date: Date, time: string): DateTime {
  const { hour, minute } = parseTimeParts(time);

  return DateTime.fromJSDate(date).set({
    hour,
    minute,
    second: 0,
    millisecond: 0,
  });
}

function getDateLabel(d: Date | undefined): string {
  if (!d) {
    return "—";
  }

  return DateTime.fromJSDate(d).toFormat("MMM d, yyyy");
}

export function formatCustomRangeLabel(start: DateTime, end: DateTime): string {
  const timeFmt = "h:mm a";

  if (start.hasSame(end, "day")) {
    return `${start.toFormat(`MMM d, ${timeFmt}`)} – ${end.toFormat(timeFmt)}`;
  }

  if (start.hasSame(end, "year")) {
    return `${start.toFormat(`MMM d, ${timeFmt}`)} – ${end.toFormat(
      `MMM d, ${timeFmt}`,
    )}`;
  }

  return `${start.toFormat(`MMM d, yyyy, ${timeFmt}`)} – ${end.toFormat(
    `MMM d, yyyy, ${timeFmt}`,
  )}`;
}

export type TelemetryCustomDateRangePopoverContentProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (start: DateTime, end: DateTime) => void;
  /**
   * Seeds the draft from these instead of `useTelemetryStore` — used by
   * callers (e.g. the Raw Data modal) that keep their own window state and
   * are not part of the Telemetry History panel.
   */
  initialStart?: DateTime;
  initialEnd?: DateTime;
  /** Overrides the built-in 30-day cap (the Telemetry History panel's own limit). */
  maxRangeMs?: number;
  /** Disallows a start before this instant (e.g. raw history's retention start). */
  earliestAllowedStart?: DateTime;
};

export function TelemetryCustomDateRangePopoverContent({
  isOpen,
  onOpenChange,
  onApply,
  initialStart,
  initialEnd,
  maxRangeMs = MAX_RANGE_MS,
  earliestAllowedStart,
}: TelemetryCustomDateRangePopoverContentProps) {
  const storeStart = useTelemetryStore((s) => s.startDate);
  const storeEnd = useTelemetryStore((s) => s.endDate);

  const [draft, setDraft] = useState<PickerDateRange>({
    from: undefined,
    to: undefined,
  });
  const [month, setMonth] = useState<Date>(new Date());
  const [startTime, setStartTime] = useState("00:00");
  const [endTime, setEndTime] = useState("23:59");
  const [applyError, setApplyError] = useState<string | null>(null);

  const syncDraftFromStore = useCallback(() => {
    const start = firstValid(
      initialStart,
      storeStart,
      DateTime.now().minus({ hours: 1 }),
    );
    const end = firstValid(initialEnd, storeEnd, DateTime.now());

    setDraft({
      from: start.toJSDate(),
      to: end.toJSDate(),
    });
    setMonth(start.toJSDate());
    setStartTime(start.toFormat("HH:mm"));
    setEndTime(end.toFormat("HH:mm"));
    setApplyError(null);
  }, [storeEnd, storeStart, initialStart, initialEnd]);

  useEffect(() => {
    if (isOpen) {
      syncDraftFromStore();
    }
  }, [isOpen, syncDraftFromStore]);

  const calendarValue = useMemo(() => {
    if (!draft.from && !draft.to) {
      return { from: undefined, to: undefined };
    }

    return { from: draft.from, to: draft.to };
  }, [draft.from, draft.to]);

  const handleApply = () => {
    setApplyError(null);

    if (!draft.from || !draft.to) {
      setApplyError("Select a start and end date");

      return;
    }

    const start = combineDateAndTime(draft.from, startTime);
    const end = combineDateAndTime(draft.to, endTime);

    if (end <= start) {
      setApplyError("End must be after start");

      return;
    }

    const now = DateTime.now();

    if (end > now) {
      setApplyError("End time cannot be in the future");

      return;
    }

    if (end.toMillis() - start.toMillis() > maxRangeMs) {
      const days = Math.round(maxRangeMs / (24 * 60 * 60 * 1000));

      setApplyError(`Range cannot exceed ${days} days`);

      return;
    }

    if (
      earliestAllowedStart?.isValid === true &&
      start < earliestAllowedStart
    ) {
      setApplyError(
        `History begins ${earliestAllowedStart.toFormat("MMM d, yyyy")}`,
      );

      return;
    }

    onApply(start, end);
    onOpenChange(false);
  };

  const handleClear = () => {
    setDraft({ from: undefined, to: undefined });
    setApplyError(null);
  };

  return (
    <PopoverContent
      align="end"
      className="w-auto rounded-xl border border-solid border-gray-200 bg-white p-0 shadow-lg"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="grid grid-cols-2 items-center border-b px-4 py-3">
        <div className="min-w-[80px]">
          <span className="text-xs text-gray-500">Start date</span>
          <div className="text-sm font-medium text-gray-900">
            {getDateLabel(draft?.from)}
          </div>
        </div>
        <div className="min-w-[80px] text-right">
          <span className="text-xs text-gray-500">End date</span>
          <div className="text-sm font-medium text-gray-900">
            {getDateLabel(draft?.to)}
          </div>
        </div>
      </div>

      <Calendar
        required
        mode="range"
        numberOfMonths={1}
        month={month}
        selected={calendarValue}
        disabled={
          earliestAllowedStart?.isValid === true
            ? [
                { after: endOfToday() },
                { before: earliestAllowedStart.toJSDate() },
              ]
            : [{ after: endOfToday() }]
        }
        onMonthChange={setMonth}
        onSelect={(value: PickerDateRange | undefined) => {
          setApplyError(null);
          if (!value) {
            return;
          }

          setDraft({
            from: value.from ?? draft.from,
            to: value.to ?? draft.to,
          });
        }}
      />

      <div className="grid grid-cols-2 gap-3 border-t border-gray-100 px-4 py-3">
        <TextField
          type="time"
          label="Start time"
          fieldSize="small"
          margin="dense"
          value={startTime}
          onChange={(e) => {
            setApplyError(null);
            setStartTime(
              typeof e === "string" ? e : (e.target as HTMLInputElement).value,
            );
          }}
        />
        <TextField
          type="time"
          label="End time"
          fieldSize="small"
          margin="dense"
          value={endTime}
          onChange={(e) => {
            setApplyError(null);
            setEndTime(
              typeof e === "string" ? e : (e.target as HTMLInputElement).value,
            );
          }}
        />
      </div>

      {applyError ? (
        <p className="px-4 pb-1 text-xs text-red-600">{applyError}</p>
      ) : null}

      <div className="flex justify-between gap-2 border-t p-3">
        <TextButton variant="outlined" size="small" onClick={handleClear}>
          Clear
        </TextButton>
        <Button
          size="small"
          variant="filled"
          disabled={!draft?.from || !draft?.to}
          onClick={handleApply}
        >
          Apply
        </Button>
      </div>
    </PopoverContent>
  );
}

/** Shows the active telemetry window from the store for any preset (1h / 1d / 1w / custom). */
export function TelemetryCustomRangeLabel() {
  const text = useSyncExternalStore(
    useTelemetryStore.subscribe,
    () => {
      const { startDate, endDate } = useTelemetryStore.getState();

      if (startDate?.isValid === true && endDate?.isValid === true) {
        return formatCustomRangeLabel(startDate, endDate);
      }

      return null;
    },
    () => null,
  );

  return (
    <div
      className="mt-3 flex h-6 shrink-0 items-center justify-end text-xs text-gray-600"
      aria-live="polite"
    >
      {text ? (
        <span className="truncate">{text}</span>
      ) : (
        <span aria-hidden className="invisible select-none">
          &nbsp;
        </span>
      )}
    </div>
  );
}
