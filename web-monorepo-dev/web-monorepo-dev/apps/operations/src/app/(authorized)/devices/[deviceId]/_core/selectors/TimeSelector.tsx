"use client";

import { determineBucket } from "@nclarity/shared";
import {
  Popover,
  PopoverAnchor,
  ToggleGroup,
  ToggleGroupItem,
} from "@nclarity/ui";
import { DateTime, Duration } from "luxon";
import { useState } from "react";

import {
  setDatesAndRange,
  useTelemetryStore,
  type TimeSelectorTimeRanges,
} from "../store/telemetry";
import { TelemetryCustomDateRangePopoverContent } from "./date-selector";

export function TimeSelector() {
  const { startDate, endDate, timeRange } = useTelemetryStore();
  const [isCustomOpen, setIsCustomOpen] = useState(false);

  const { granularity } = determineBucket(
    endDate.diff(startDate, ["days", "hours"]),
  );

  const handleRangeChange = (value: TimeSelectorTimeRanges) => {
    if (value === "custom") {
      setIsCustomOpen(true);
      setDatesAndRange(startDate, endDate, "custom");

      return;
    }

    const regex = /(\d+)([hdw])/;
    const match = value.match(regex);

    if (!match) return;

    setIsCustomOpen(false);

    const num = parseInt(match[1], 10);
    const unit = match[2];
    let duration = Duration.fromObject({});

    switch (unit) {
      case "h":
        duration = Duration.fromObject({ hours: num });
        break;
      case "d":
        duration = Duration.fromObject({ hours: 23, minutes: 59 });
        break;
      case "w":
        duration = Duration.fromObject({ weeks: num });
        break;
      default:
        return;
    }

    const newStart = DateTime.now().minus(duration.toObject());
    const newEnd = DateTime.now();

    setDatesAndRange(newStart, newEnd, value);
  };

  const handleCustomApply = (start: DateTime, end: DateTime) => {
    setDatesAndRange(start, end, "custom");
  };

  return (
    <div className="flex flex-row items-center gap-2">
      <Popover open={isCustomOpen} onOpenChange={setIsCustomOpen}>
        <PopoverAnchor asChild>
          <ToggleGroup
            type="single"
            appearance="segmented"
            className="h-9 !border-gray-300 !p-0 !shadow-none"
            value={timeRange}
            onValueChange={handleRangeChange}
          >
            <ToggleGroupItem
              value="1h"
              className="!h-9 !px-4 !py-0 text-sm font-medium"
            >
              Hour
            </ToggleGroupItem>
            <ToggleGroupItem
              value="1d"
              className="!h-9 !px-4 !py-0 text-sm font-medium"
            >
              Day
            </ToggleGroupItem>
            <ToggleGroupItem
              value="1w"
              className="!h-9 !px-4 !py-0 text-sm font-medium"
            >
              Week
            </ToggleGroupItem>
            <ToggleGroupItem
              value="custom"
              className="!h-9 !px-4 !py-0 text-sm font-medium"
              onClick={() => setIsCustomOpen(true)}
            >
              Custom
            </ToggleGroupItem>
          </ToggleGroup>
        </PopoverAnchor>
        <TelemetryCustomDateRangePopoverContent
          isOpen={isCustomOpen}
          onOpenChange={setIsCustomOpen}
          onApply={handleCustomApply}
        />
      </Popover>
      <span
        className="flex h-9 w-24 flex-shrink-0 items-center justify-center rounded-md border border-solid border-gray-300 bg-white text-sm font-medium text-gray-700"
        aria-label="Aggregation"
      >
        {granularity} Avg
      </span>
    </div>
  );
}
