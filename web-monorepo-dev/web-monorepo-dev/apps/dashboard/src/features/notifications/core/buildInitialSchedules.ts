import { SchedulePreference, WeekDay } from "@nclarityai/contracts";

import {
  ScheduleFormValues,
  UserPreferencesFormValues,
} from "../validations/userPreferenceValidationsForm";

export function buildInitialSchedules(
  schedules: SchedulePreference[],
): UserPreferencesFormValues["schedules"] {
  const response: Record<WeekDay, ScheduleFormValues> = {} as Record<
    WeekDay,
    ScheduleFormValues
  >;

  for (const weekday of Object.values<WeekDay>(WeekDay)) {
    const foundSchedules = schedules.filter((s) => s.dayOfWeek === weekday);

    if (foundSchedules.length > 0) {
      response[weekday] = {
        utcOffset: foundSchedules[0]?.utcOffset ?? -8,
        dayOfWeek: weekday,
        enabled: true,
        times: foundSchedules.map((schedule) => ({
          id: schedule.id,
          utcOffset: schedule.utcOffset,
          dayOfWeek: schedule.dayOfWeek,
          fromTime: schedule.fromTime,
          toTime: schedule.toTime,
        })),
      };
    } else {
      response[weekday] = {
        utcOffset: -8,
        dayOfWeek: weekday,
        enabled: false,
        times: [],
      };
    }
  }

  return response;
}

export function getSchedulesPayload(
  schedules: UserPreferencesFormValues["schedules"],
  utcOffset: number,
): Partial<SchedulePreference>[] | undefined {
  const values = Object.values(schedules ?? {}).filter(
    (schedule) => schedule?.enabled,
  );

  const schedulesPayload: Partial<SchedulePreference>[] = [];

  for (const schedule of values) {
    const slots = schedule?.times.map((time) => ({
      id: time.id ? time.id : undefined,
      utcOffset: utcOffset,
      dayOfWeek: time.dayOfWeek,
      fromTime: time.fromTime,
      toTime: time.toTime,
    }));

    schedulesPayload.push(...slots);
  }

  if (schedulesPayload.length === 0) {
    return undefined;
  }

  return schedulesPayload;
}
