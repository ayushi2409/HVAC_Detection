"use client";

import {
  Button,
  Calendar,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@nclarity/ui";
import { cn } from "@nclarity/ui/utils";
import { CalendarIcon } from "@heroicons/react/24/outline";
import { DateTime } from "luxon";
import { useEffect, useMemo, useState } from "react";

import { useBuildingTimezone } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useBuildingTimezone";
import { subtractDays } from "@/utils/date";
import {
  DateRange,
  setDateRange,
  useDateRangeStore,
} from "../store/date-range";

function DateDisplay({ label, value }: { label: string; value?: Date }) {
  return (
    <div className="flex flex-1 flex-col gap-1">
      <span className="text-[12px] font-normal leading-[1.2] text-gray-900">
        {label}
      </span>
      <div className="flex h-10 items-center justify-between rounded-lg border-[1.5px] border-solid border-gray-200 bg-white pl-3 pr-2">
        <span
          className={cn(
            "text-[14px] font-normal leading-[1.2]",
            !value ? "text-[#6a7895]" : "text-gray-900",
          )}
        >
          {value
            ? DateTime.fromJSDate(value).toFormat("MM/dd/yyyy")
            : "MM/DD/YYYY"}
        </span>
        <CalendarIcon className="h-5 w-5 stroke-2 text-gray-500" />
      </div>
    </div>
  );
}

export function DateRangeSelector() {
  const { from, to } = useDateRangeStore();
  const { buildingTimezone } = useBuildingTimezone();
  const date: DateRange = { from, to };
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState<Date>(from ?? new Date());
  const [draft, setDraft] = useState<DateRange>({
    from: from,
    to: to,
  });

  const calenderValue = useMemo(() => {
    if (!draft?.from && !draft?.to) {
      return { from: undefined, to: undefined };
    }

    return {
      from: draft.from
        ? DateTime.fromJSDate(draft.from, {
            zone: buildingTimezone as string,
          }).toJSDate()
        : undefined,
      to: draft.to
        ? DateTime.fromJSDate(draft.to, {
            zone: buildingTimezone as string,
          }).toJSDate()
        : undefined,
    };
  }, [draft, buildingTimezone]);

  useEffect(() => {
    if (open) {
      setDraft({ from, to });
      if (from) setMonth(from);
    }
  }, [open, from, to]);

  const handleQuickSelect = (days: number) => {
    const today = new Date();
    const startDate = subtractDays(today, days);

    setDraft({ from: startDate, to: today });
    setMonth(startDate);
  };

  return (
    <div className="grid gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outlined"
            size="medium"
            className={cn("h-10 w-10 p-0", !date && "text-gray-600")}
          >
            <CalendarIcon className="h-6 w-6 shrink-0" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          align="end"
          sideOffset={8}
          className="w-[372px] overflow-hidden rounded-[12px] border border-solid border-gray-200 bg-white p-0 shadow-[0px_4px_10px_0px_rgba(0,0,0,0.16)]"
        >
          <div className="border-0 border-b-2 border-solid border-gray-200 p-2">
            <h3 className="m-0 p-0 text-[16px] font-bold text-[#0f1115]">
              Set Date Range
            </h3>
          </div>

          <div className="flex flex-col gap-4 p-4">
            <div className="flex w-full gap-4">
              <DateDisplay label="Start Date" value={draft?.from} />
              <DateDisplay label="End Date" value={draft?.to} />
            </div>

            <div className="flex w-full flex-wrap gap-[6px]">
              {[3, 7, 15, 30].map((days) => (
                <Button
                  key={days}
                  variant="outlined"
                  className="text-brand rounded-full border-none bg-[#f3ecf9]"
                  size="small"
                  onClick={() => handleQuickSelect(days)}
                >
                  Last {days} Days
                </Button>
              ))}
            </div>

            <div className="w-full rounded-[6px] border border-solid border-[rgba(25,25,31,0.12)] bg-white px-[30px] py-[20px]">
              <Calendar
                required
                mode="range"
                numberOfMonths={1}
                month={month}
                selected={calenderValue}
                className="w-full p-0"
                disabled={[
                  { before: subtractDays(new Date(), 30), after: new Date() },
                ]}
                classNames={{
                  months: "relative w-full",
                  month: "w-full",
                  month_caption:
                    "relative flex items-center mb-4 border-0 border-b-2 border-solid border-gray-200 pb-3 px-0 h-auto",
                  caption_label:
                    "text-[18px] font-semibold text-[#333030] tracking-tight",
                  nav: "absolute right-0 top-0 z-10 flex items-center gap-1",
                  button_previous:
                    "h-6 w-6 flex items-center justify-center text-gray-700 hover:text-brand cursor-pointer border-none bg-transparent p-0",
                  button_next:
                    "h-6 w-6 flex items-center justify-center text-gray-700 hover:text-brand cursor-pointer border-none bg-transparent p-0",
                  table: "w-full border-collapse",
                  head_row: "flex w-full",
                  head_cell: "text-gray-900 font-normal text-[14px] w-10 py-0",
                  row: "flex w-full mt-0",
                  cell: "h-[40px] w-[40px] text-center text-sm p-0 relative [&:has([aria-selected])]:bg-[#f7f3fd] [&:has([aria-selected].day-range-start)]:rounded-l-[20px] [&:has([aria-selected].day-range-end)]:rounded-r-[20px] focus-within:relative focus-within:z-20",
                  day: "h-[40px] w-[40px] p-0 font-normal hover:bg-gray-100 rounded-full cursor-pointer text-gray-900 text-[14px]",
                  day_selected:
                    "text-white bg-brand hover:bg-brand rounded-full focus:bg-brand focus:text-white font-medium",
                  day_range_middle:
                    "aria-selected:bg-transparent text-gray-900 rounded-none hover:bg-transparent hover:text-gray-900",
                  day_outside:
                    "text-gray-900 opacity-50 aria-selected:bg-transparent aria-selected:text-gray-900 aria-selected:opacity-50",
                  day_range_start: "day-range-start",
                  day_range_end: "day-range-end",
                }}
                onMonthChange={setMonth}
                onSelect={(value) => {
                  setDraft({
                    from: value?.from,
                    to: value?.to,
                  });
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-0 border-t-2 border-solid border-gray-200 p-4">
            <Button
              variant="outlined"
              className="border-none"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              disabled={!draft?.from || !draft?.to}
              variant="filled"
              onClick={() => {
                setDateRange(draft);
                setOpen(false);
              }}
            >
              Apply
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
