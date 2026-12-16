"use client";

import {
  LabeledSectionNext,
  SelectField,
  SelectItem,
  ToggleGroup,
  ToggleGroupItem,
} from "@nclarity/ui";
import { WeekDay } from "@nclarityai/contracts";
import { useState } from "react";
import { Controller, FieldPath } from "react-hook-form";

import { useDeleteScheduleMutation } from "@/features/notifications/hooks/useDeleteScheduleMutation";
import useAuthenticationContext from "../../../../core/contexts/Authentication/useAuthenticationContext";
import { useFeedbackMessagesContext } from "../../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { useGetUserPreferencesQuery } from "../../../../core/queries/preferences.queries";
import { timezonesWithFormat } from "../../allTimezonesData";
import {
  ScheduleFormValues,
  UserPreferencesFormValues,
} from "../../validations/userPreferenceValidationsForm";
import { ScheduleField } from "./ScheduleComponent";

export function Availability() {
  const user = useAuthenticationContext();
  const userId = user.user.data?.id as number;
  const preferencesQuery = useGetUserPreferencesQuery(userId);
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const schedules = preferencesQuery.data?.data?.schedules;

  const [showScheduleForm, setShowScheduleForm] = useState(
    (schedules?.length ?? 0) > 0,
  );
  const deleteScheduleMutation = useDeleteScheduleMutation();

  const handleChange = (value: string) => {
    if (value === "schedule") {
      setShowScheduleForm(true);

      return;
    }

    setShowScheduleForm(false);
    const promises = schedules?.map((schedule) =>
      deleteScheduleMutation.mutateAsync(schedule.id),
    );

    if (promises?.length) {
      Promise.allSettled(promises).then((results) => {
        if (results.every((result) => result.status === "fulfilled")) {
          setFeedbackMessagesState({
            message: "User schedule preferences deleted successfully.",
            open: true,
            variant: "success",
          });
        }
      });
    }
  };

  return (
    <section className="mt-4 w-full rounded-lg bg-white p-4 shadow">
      <div className="flex flex-col">
        <h2 className="text-brand m-0 p-0 text-2xl font-normal">
          Availability
        </h2>
        <p className="mb-4 mt-0 text-sm">When would you like to be notified?</p>
      </div>
      <ToggleGroup
        appearance="segmented"
        value={showScheduleForm ? "schedule" : "always"}
        aria-label="Availability"
        type="single"
        className="flex w-full flex-row items-center font-semibold"
        onValueChange={(value) => handleChange(value)}
      >
        <ToggleGroupItem value="always">Always</ToggleGroupItem>
        <ToggleGroupItem value="schedule">Set Schedule</ToggleGroupItem>
      </ToggleGroup>
      {showScheduleForm ? (
        <div className="mt-6">
          <LabeledSectionNext label="Schedule" className="mb-0">
            <Controller<UserPreferencesFormValues>
              name="utcOffset"
              render={({ field, fieldState }) => (
                <SelectField
                  isFullWidth
                  fieldSize="small"
                  margin="dense"
                  label="Timezone"
                  name={field.name}
                  value={field.value}
                  invalid={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                >
                  {timezonesWithFormat.map(({ zone, name, offset }) => (
                    <SelectItem key={zone} value={offset.toString()}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectField>
              )}
            />
            {Object.values(WeekDay).map((day: WeekDay) => (
              <Controller<UserPreferencesFormValues>
                key={day}
                name={
                  `schedules.${day}` as FieldPath<UserPreferencesFormValues>
                }
                render={({ field, fieldState }) => (
                  <ScheduleField
                    key={field.name}
                    ref={field.ref}
                    day={day}
                    name={field.name}
                    isErrored={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                    value={field.value as ScheduleFormValues}
                  />
                )}
              />
            ))}
          </LabeledSectionNext>
        </div>
      ) : null}
    </section>
  );
}
