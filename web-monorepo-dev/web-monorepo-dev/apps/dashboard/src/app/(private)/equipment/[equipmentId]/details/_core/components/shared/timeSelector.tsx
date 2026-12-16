"use client";

import { ToggleGroup, ToggleGroupItem } from "@nclarity/ui";
import { DateTime, Duration } from "luxon";
import { useSearchParams } from "next/navigation";
import { Fragment, useEffect, useState } from "react";

import { determineBucket } from "../../helpers";
import { useBuildingTimezone } from "../../hooks/useBuildingTimezone";
import { TimeSelectorTimeRanges, useTimeSelectorStore } from "../../store";
import { CustomDatePopover } from "./CustomDatePopover";

export function TimeSelector() {
  const {
    startDate,
    endDate,
    setDatesAndBucket,
    granularity,
    timeRange,
    setTimeRange,
    hasManualChange,
    setHasManualChange,
  } = useTimeSelectorStore();

  const [isCustomPopoverOpen, setIsCustomPopoverOpen] = useState(false);
  const { buildingTimezone } = useBuildingTimezone();

  const handleDateChange = (start?: string, end?: string) => {
    const startDateTime = DateTime.fromISO(start ?? startDate.toISO());
    const endDateTime = DateTime.fromISO(end ?? endDate.toISO());

    const diff = endDateTime.diff(startDateTime, ["days", "hours"]);

    const bucket = determineBucket(diff);

    setDatesAndBucket(
      startDateTime,
      endDateTime,
      bucket.bucket,
      bucket.granularity,
    );
  };

  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  useEffect(() => {
    if (from && to && !hasManualChange) {
      handleDateChange(from, to);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to]);

  const handleRangeChange = (toggleValue: TimeSelectorTimeRanges) => {
    if (!toggleValue) {
      return;
    }

    setTimeRange(toggleValue);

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

    handleDateChange(startDate.toISO(), endDate.toISO());
  };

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
                handleDateChange(start, end);
                setHasManualChange(true);
              }}
            />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="col-span-4 flex w-full flex-row items-center justify-end gap-2">
        <p className="text-xs font-semibold text-gray-500">
          {startDate.toBuildingTime(
            buildingTimezone,
            "LLL d, yyyy 'at' hh:mm a",
          )}{" "}
          -{" "}
          {endDate.toBuildingTime(buildingTimezone, "LLL d, yyyy 'at' hh:mm a")}
        </p>
        <span className="text-brand text-bold rounded-md border-none px-2 py-[calc(theme(spacing[1.5])-1px)] text-sm ring-1 ring-inset ring-gray-300">
          {granularity}
        </span>
      </div>
    </Fragment>
  );
}
