import {
  IconButton,
  LabeledSectionNext,
  ToggleGroup,
  ToggleGroupItem,
} from "@nclarity/ui";
import { ExclamationTriangleIcon, TrashIcon } from "@heroicons/react/24/solid";
import { WeekDay } from "@nclarityai/contracts";
import clsx from "classnames";
import { Controller, useFormContext } from "react-hook-form";

import { useScheduleForm } from "../../hooks/useScheduleForm";
import { ScheduleFormData } from "../../validations/equipmentScheduleValidation";
import { TimeSection } from "./timeSection";

export function ScheduleBlock({
  blockIndex,
  onRemove,
}: {
  blockIndex: number;
  onRemove: () => void;
}) {
  const { removeScheduleItem } = useScheduleForm();
  const form = useFormContext<ScheduleFormData>();
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const scheduleErrors = form.formState.errors.schedules?.[blockIndex]?.days;

  let conflictingDay: WeekDay | null = null;

  if (scheduleErrors?.message) {
    try {
      const errorData = JSON.parse(scheduleErrors.message);

      conflictingDay = errorData.conflictingDay;
    } catch (error) {
      console.error("Error parsing schedule error message", error);
    }
  }

  return (
    <LabeledSectionNext label="Days">
      <div className="my-2 flex flex-row items-center justify-between gap-2">
        <div className="flex flex-row gap-2">
          <Controller
            name={`schedules.${blockIndex}.days`}
            control={form.control}
            render={({ field }) => (
              <ToggleGroup
                ref={field.ref}
                type="multiple"
                value={field.value.map((day) => day.day)}
                onBlur={field.onBlur}
                onValueChange={(selectedDays) => {
                  const currentDays = field.value;

                  const deselectedDays = currentDays.filter(
                    (day) => !selectedDays.includes(day.day),
                  );

                  deselectedDays.map((day) => {
                    if (day.id) {
                      removeScheduleItem(day.id, "day");
                    }
                  });
                  const updatedDays = selectedDays.map((day) => {
                    const existingDay = currentDays.find((d) => d.day === day);

                    return existingDay ? { ...existingDay } : { day };
                  });

                  field.onChange(updatedDays);
                  form.trigger(`schedules.${blockIndex}.days`);
                }}
              >
                {days.map((day) => {
                  const isConflictingDay = day === conflictingDay;
                  const hasDayError =
                    isConflictingDay ||
                    form.formState.errors.schedules?.[blockIndex]?.days?.some?.(
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      (d: any) => d?.day?.message,
                    );

                  return (
                    <ToggleGroupItem
                      key={day}
                      value={day}
                      className={clsx(
                        "mr-2 border-2 border-solid",
                        hasDayError
                          ? "border-red-500 bg-red-100 text-red-600"
                          : "border-brand-200 text-brand-500",
                      )}
                    >
                      {day.slice(0, 3)}
                    </ToggleGroupItem>
                  );
                })}
              </ToggleGroup>
            )}
          />
        </div>
        <div className="flex flex-row gap-2">
          <IconButton type="button" variant="outlined" onClick={onRemove}>
            <TrashIcon className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
      {conflictingDay ? (
        <div className="mt-1 flex items-center gap-2 text-red-500">
          <ExclamationTriangleIcon className="h-4 w-4" />
          <p className="m-0 p-0 text-xs">
            {`Day ${conflictingDay} is already used`}
          </p>
        </div>
      ) : null}
      {scheduleErrors?.message && !conflictingDay ? (
        <div className="mt-1 flex items-center gap-2 text-red-500">
          <ExclamationTriangleIcon className="h-4 w-4" />
          <p className="m-0 p-0 text-xs">{scheduleErrors?.message}</p>
        </div>
      ) : null}

      <div className="my-2 flex flex-col gap-2">
        <h3 className="text-brand m-0 p-0 text-sm font-semibold">Time</h3>
        <TimeSection blockIndex={blockIndex} />
      </div>
    </LabeledSectionNext>
  );
}
