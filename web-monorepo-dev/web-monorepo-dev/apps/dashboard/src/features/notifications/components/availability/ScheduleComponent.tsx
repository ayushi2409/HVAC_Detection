"use client";

import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import {
  Checkbox,
  FormControl,
  FormControlLabel,
  IconButton,
  TextField,
} from "@mui/material";
import { WeekDay } from "@nclarityai/contracts";
import clsx from "classnames";
import { forwardRef } from "react";
import {
  Controller,
  FieldPath,
  useFieldArray,
  useFormContext,
} from "react-hook-form";

import { formatToTimeString } from "../../core/formatTime";
import { useDeleteScheduleMutation } from "../../hooks/useDeleteScheduleMutation";
import {
  INITIAL_TIME_SLOT,
  ScheduleFormValues,
  UserPreferencesFormValues,
} from "../../validations/userPreferenceValidationsForm";

type ScheduleProps = {
  name: FieldPath<UserPreferencesFormValues>;
  day: WeekDay;
  isErrored?: boolean;
  helperText?: string;
  value?: ScheduleFormValues;
};

export const ScheduleField = forwardRef<HTMLDivElement, ScheduleProps>(
  function Schedule(props: ScheduleProps, ref) {
    const { day, name, isErrored, helperText, value } = props;

    const { setValue, watch, resetField } = useFormContext();
    const timeSlotsFields = useFieldArray({
      name: `${name}.times`,
    });
    const deleteScheduleMutation = useDeleteScheduleMutation();

    const currentScheduleTimes = value?.times ?? [];
    const isScheduleEnabled = watch(`${name}.enabled`);

    const handleSlotTimeDelete = () => {
      const lastItem = currentScheduleTimes[currentScheduleTimes.length - 1];

      if (timeSlotsFields.fields.length === 1) {
        timeSlotsFields.remove(0);
        setValue(`${name}.enabled`, false, {
          shouldDirty: true,
        });
      } else {
        timeSlotsFields.remove(currentScheduleTimes.length - 1);
      }

      if (lastItem?.id) {
        deleteScheduleMutation.mutate(lastItem?.id);
      }
    };

    const handleOnCheckboxChange = (
      event: React.ChangeEvent<HTMLInputElement>,
    ) => {
      if (event.target.checked) {
        timeSlotsFields.append({
          ...INITIAL_TIME_SLOT,
          dayOfWeek: day,
        });

        return;
      }

      value?.times.forEach((time) => {
        if (time.id) {
          deleteScheduleMutation.mutate(time.id);
        }
      });

      resetField(`${name}.times`, {
        defaultValue: [],
      });
    };

    return (
      <div
        ref={ref}
        className={clsx(
          "border-0 border-b border-solid py-2 last-of-type:border-b-0",
          {
            "border-red-500": isErrored,
            "border-gray-300": !isErrored,
          },
        )}
      >
        <div className="grid grid-cols-5 items-center gap-2 ">
          <div className="col-span-1 flex items-center">
            <Controller
              name={`schedules.${day}.enabled`}
              render={({ field }) => (
                <FormControl
                  classes={{
                    root: "items-center flex justify-center",
                  }}
                >
                  <FormControlLabel
                    label={day.slice(0, 3)}
                    classes={{ label: "text-base font-semibold uppercase" }}
                    control={
                      <Checkbox
                        checked={field.value}
                        inputRef={field.ref}
                        classes={{
                          root: "px-2 py-0",
                        }}
                        onBlur={field.onBlur}
                        onChange={(event) => {
                          field.onChange(event);
                          handleOnCheckboxChange(event);
                        }}
                      />
                    }
                  />
                </FormControl>
              )}
            />
          </div>
          <div className="col-span-4 flex items-center">
            {isScheduleEnabled ? (
              <div className="grid grid-cols-7 items-start gap-2">
                <div className="col-span-5 grid">
                  {timeSlotsFields.fields.map((timeSlot, index) => (
                    <div
                      key={timeSlot.id}
                      className="col-span-3 grid grid-cols-2 gap-2 pb-4 last-of-type:pb-0"
                    >
                      <Controller
                        name={`${name}.times.${index}.fromTime`}
                        render={({ field, fieldState }) => {
                          const formattedStartTime = formatToTimeString(
                            field.value,
                          );

                          return (
                            <TextField
                              label="Start Time"
                              size="small"
                              value={formattedStartTime}
                              InputLabelProps={{ shrink: true }}
                              inputRef={field.ref}
                              name={field.name}
                              helperText={fieldState.error?.message}
                              error={Boolean(fieldState.error)}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                            />
                          );
                        }}
                      />
                      <Controller
                        name={`${name}.times.${index}.toTime`}
                        render={({ field, fieldState }) => {
                          const formattedEndTime = formatToTimeString(
                            field.value,
                          );

                          return (
                            <TextField
                              label="End Time"
                              size="small"
                              value={formattedEndTime}
                              InputLabelProps={{ shrink: true }}
                              inputRef={field.ref}
                              name={field.name}
                              helperText={fieldState.error?.message}
                              error={Boolean(fieldState.error)}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                            />
                          );
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div className="col-span-2 flex justify-end self-center">
                  <IconButton onClick={handleSlotTimeDelete}>
                    <DeleteOutlinedIcon />
                  </IconButton>
                  <IconButton
                    onClick={() =>
                      timeSlotsFields.append({
                        ...INITIAL_TIME_SLOT,
                        dayOfWeek: day,
                      })
                    }
                  >
                    <AddIcon />
                  </IconButton>
                </div>
              </div>
            ) : (
              <p className="my-0 py-2 text-base">Unavailable</p>
            )}
          </div>
        </div>
        {helperText ? (
          <p
            className={clsx("text-xs", {
              "text-red-500": isErrored,
              "text-gray-500": !isErrored,
            })}
          >
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);
