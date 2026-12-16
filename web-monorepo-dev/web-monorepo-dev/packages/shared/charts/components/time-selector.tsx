"use client";

import { ToggleGroup, ToggleGroupItem } from "@nclarity/ui";
import { DateTime, Duration } from "luxon";
import { Fragment, useState } from "react";

import {
  TimeSelectorTimeRanges,
  determineBucket,
  setDates,
  setDatesAndRange,
  useTimeSelectorStore,
} from "../core/store";
import { CustomDatePopover } from "./date-selector";

export function TimeSelector(props: { timezone?: string | null }) {
  const { timezone } = props;
  const { startDate, endDate, timeRange, setHasManualChange } =
    useTimeSelectorStore();

  const { granularity } = determineBucket(
    endDate.diff(startDate, ["days", "hours"]),
  );

  const [isCustomPopoverOpen, setIsCustomPopoverOpen] = useState(false);

  // TODO: Add support for query params
  // const searchParams = useSearchParams();
  // const from = searchParams.get("from");
  // const to = searchParams.get("to");

  // useEffect(() => {
  //   if (from && to && !hasManualChange) {
  //     handleDateChange(from, to);
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [from, to]);

  const handleRangeChange = (toggleValue: TimeSelectorTimeRanges) => {
    if (!toggleValue) {
      return;
    }

    if (toggleValue === "custom") {
      setIsCustomPopoverOpen(true);

      return;
    }

    setIsCustomPopoverOpen(false);

    const regex = /(\d+)([hdw])/;
    const match = toggleValue.match(regex);

    if (!match) {
      return;
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    let duration = Duration.fromObject({});

    switch (unit) {
      case "h":
        duration = Duration.fromObject({ hours: value });
        break;
      case "d":
        duration = Duration.fromObject({ hours: 23, minutes: 59 });
        break;
      case "w":
        duration = Duration.fromObject({ weeks: value });
        break;
      default:
        return;
    }

    const startDate = DateTime.now().minus(duration?.toObject() ?? {});
    const endDate = DateTime.now();

    setDatesAndRange(startDate, endDate, toggleValue);
  };
  const startDateWithTimezone = timezone
    ? startDate.setZone(timezone)
    : startDate;
  const endDateWithTimezone = timezone ? endDate.setZone(timezone) : endDate;

  return (
    <Fragment>
      <div className="col-span-4 flex flex-row items-center justify-center gap-2">
        <ToggleGroup
          type="single"
          className="flex flex-row items-center gap-2 font-semibold"
          value={timeRange}
          onValueChange={handleRangeChange}
        >
          <ToggleGroupItem value="1h">Hour</ToggleGroupItem>
          <ToggleGroupItem value="1d">Day</ToggleGroupItem>
          <ToggleGroupItem value="1w">Week</ToggleGroupItem>
          <ToggleGroupItem value="custom">
            <CustomDatePopover
              isOpen={isCustomPopoverOpen}
              setIsOpen={setIsCustomPopoverOpen}
              onApply={(start, end) => {
                const startDate = DateTime.fromISO(start, {
                  zone: timezone as string,
                });
                const endDate = DateTime.fromISO(end, {
                  zone: timezone as string,
                });

                setDates(startDate, endDate);
                setHasManualChange(true);
              }}
            />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="col-span-4 flex w-full flex-row items-center justify-end gap-2">
        <p className="text-xs font-semibold text-gray-500">
          {startDateWithTimezone.toLocaleString({
            timeStyle: "short",
            dateStyle: "medium",
            hour12: true,
          })}{" "}
          -{" "}
          {endDateWithTimezone.toLocaleString({
            timeStyle: "short",
            dateStyle: "medium",
            hour12: true,
          })}
        </p>
        <span className="text-brand text-bold rounded-md border-none px-2 py-[calc(theme(spacing[1.5])-1px)] text-sm ring-1 ring-inset ring-gray-300">
          {granularity}
        </span>
      </div>
    </Fragment>
  );
}
