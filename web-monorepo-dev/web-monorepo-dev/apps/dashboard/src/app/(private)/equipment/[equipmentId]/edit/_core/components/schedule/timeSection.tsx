import { IconButton } from "@nclarity/ui";
import { ExclamationTriangleIcon, PlusIcon } from "@heroicons/react/24/solid";
import { Fragment } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";

import { useScheduleForm } from "../../hooks/useScheduleForm";
import { ScheduleFormData } from "../../validations/equipmentScheduleValidation";
import { TimeRangePill } from "./timePill";

export function TimeSection({ blockIndex }: { blockIndex: number }) {
  const form = useFormContext<ScheduleFormData>();
  const {
    fields: timeRanges,
    append: appendTimeRange,
    remove: removeTimeRange,
  } = useFieldArray({
    control: form.control,
    name: `schedules.${blockIndex}.timeRanges`,
  });

  const { removeScheduleItem } = useScheduleForm();

  const timeRangeErrors =
    form.formState.errors.schedules?.[blockIndex]?.timeRanges;

  const handleRemoveTimeRange = (timeRangeIndex: number) => {
    const timeRangeToDelete = form.getValues(
      `schedules.${blockIndex}.timeRanges.${timeRangeIndex}`,
    );

    if (timeRangeToDelete?.id) {
      removeScheduleItem(timeRangeToDelete.id, "time-range");
    }

    removeTimeRange(timeRangeIndex);
    form.trigger(`schedules.${blockIndex}.timeRanges`);
  };

  const handleAddTimeRange = () => {
    appendTimeRange({ startTime: "06:00 AM", endTime: "07:00 AM" });
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex flex-row flex-wrap items-center gap-2">
        {timeRanges.map((field, idx) => {
          const currentErrors = timeRangeErrors?.[idx];
          const hasError =
            !!currentErrors?.startTime ||
            !!currentErrors?.endTime ||
            !!currentErrors?.message;

          return (
            <Fragment key={field.id}>
              <div className="relative">
                <TimeRangePill
                  blockIndex={blockIndex}
                  timeRangeIndex={idx}
                  hasError={hasError}
                  onRemove={() => handleRemoveTimeRange(idx)}
                />
              </div>
              {hasError ? (
                <div className="absolute -bottom-5 left-0 flex items-center gap-1 text-xs text-red-500">
                  <ExclamationTriangleIcon className="h-3 w-3" />
                  <span className="flex flex-col">
                    {currentErrors?.message}
                  </span>
                </div>
              ) : null}
            </Fragment>
          );
        })}
        <IconButton
          type="button"
          variant="outlined"
          onClick={handleAddTimeRange}
        >
          <PlusIcon className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  );
}
