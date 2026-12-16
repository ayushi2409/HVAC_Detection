import { IconButton } from "@nclarity/ui";
import { CheckIcon, XMarkIcon } from "@heroicons/react/24/solid";
import clsx from "classnames";
import { DateTime } from "luxon";
import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { ScheduleFormData } from "../../validations/equipmentScheduleValidation";

export function TimeRangePill({
  blockIndex,
  timeRangeIndex,
  onRemove,
  editInitially = false,
  hasError = false,
}: {
  blockIndex: number;
  timeRangeIndex: number;
  onRemove: () => void;
  editInitially?: boolean;
  hasError?: boolean;
}) {
  const form = useFormContext<ScheduleFormData>();
  const [isEditing, setIsEditing] = useState(editInitially);

  const timeRange = form.watch(
    `schedules.${blockIndex}.timeRanges.${timeRangeIndex}`,
  );

  const baseStyles =
    "flex flex-row items-center gap-2 text-sm font-semibold transition-all duration-300 ease-in-out";
  const editingStyles =
    "border-brand-200 rounded-full border-2 border-solid bg-brand-600 bg-opacity-10 px-1";
  const displayStyles = clsx(
    "rounded-full border-2 border-solid px-2 py-0",
    hasError
      ? "border-red-500 bg-red-100 text-red-600"
      : "border-brand-200 bg-brand-600 text-brand-500 bg-opacity-10",
  );

  if (isEditing) {
    return (
      <div className={`${baseStyles} ${editingStyles}`}>
        <TimeInput12h
          name={`schedules.${blockIndex}.timeRanges.${timeRangeIndex}.startTime`}
          defaultValue={timeRange?.startTime || "12:00 AM"}
          onChange={(value12) => {
            form.setValue(
              `schedules.${blockIndex}.timeRanges.${timeRangeIndex}.startTime`,
              value12,
              { shouldDirty: true },
            );
          }}
        />
        <span>-</span>
        <TimeInput12h
          name={`schedules.${blockIndex}.timeRanges.${timeRangeIndex}.endTime`}
          defaultValue={timeRange?.endTime || "11:59 PM"}
          onChange={(value12) => {
            form.setValue(
              `schedules.${blockIndex}.timeRanges.${timeRangeIndex}.endTime`,
              value12,
              { shouldDirty: true },
            );
          }}
        />
        <IconButton
          type="button"
          variant="outlined"
          onClick={() => setIsEditing(false)}
        >
          <CheckIcon className="h-4 w-4" />
        </IconButton>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      className={`${baseStyles} ${displayStyles}`}
      onClick={() => setIsEditing(true)}
      onKeyDown={() => setIsEditing(true)}
    >
      <p className="m-0 p-0">
        {timeRange?.startTime || "12:00 AM"} -{" "}
        {timeRange?.endTime || "11:59 PM"}
      </p>
      <IconButton
        type="button"
        variant="outlined"
        onClick={(e) => {
          onRemove();
          e.stopPropagation();
        }}
      >
        <XMarkIcon className="h-4 w-4" />
      </IconButton>
    </div>
  );
}

function TimeInput12h({
  name,
  onChange,
  defaultValue = "12:00 AM",
}: {
  name: string;
  onChange: (value12: string) => void;
  defaultValue?: string;
}) {
  const { control } = useFormContext<ScheduleFormData>();

  return (
    <Controller
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      name={name as any}
      control={control}
      defaultValue={defaultValue}
      render={({ field }) => {
        const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
          const time24 = e.target.value;
          const time12 = DateTime.fromFormat(time24, "HH:mm").toFormat(
            "h:mm a",
          );

          field.onChange(time12);
          onChange(time12);
        };

        const inputValue = DateTime.fromFormat(
          field.value || defaultValue,
          "h:mm a",
        ).toFormat("HH:mm");

        return (
          <input
            ref={field.ref}
            type="time"
            name={field.name}
            value={inputValue}
            className="text-brand m-0 w-24 border-none bg-transparent p-1 font-semibold"
            onChange={handleTimeChange}
            onBlur={field.onBlur}
          />
        );
      }}
    />
  );
}
