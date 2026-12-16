import { WeekDay } from "@nclarityai/contracts";
import { z } from "zod";

import { convert12to24 } from "@/utils/convertTime";

const timeRangeSchema = z
  .object({
    id: z.string().optional(),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
  })
  .superRefine((data, ctx) => {
    const start24 = convert12to24(data.startTime);
    const end24 = convert12to24(data.endTime);

    if (start24 >= end24) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Start time must be before end time",
        path: ["startTime"],
        params: {
          invalidValue: data.startTime,
          convertedValue: start24,
          expected: `Time before ${data.endTime} (${end24} in 24h format)`,
        },
      });
    }
  });

const scheduleItemSchema = z
  .object({
    id: z.string().optional(), //id from useFieldArray
    originalId: z.string().optional(), //id from backend
    days: z
      .array(
        z.object({
          day: z.nativeEnum(WeekDay),
          id: z.string().optional(),
        }),
      )
      .min(1, { message: "Select at least one day" }),
    timeRanges: z
      .array(timeRangeSchema)
      .min(1, { message: "Add at least one time range" }),
  })
  .superRefine((data, ctx) => {
    data.timeRanges.forEach((range, index) => {
      const start24 = convert12to24(range.startTime);
      const end24 = convert12to24(range.endTime);

      if (start24 >= end24) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Start time must be before end time",
          path: ["timeRanges", index, "startTime"],
        });
      }
    });

    const sortedRanges = data.timeRanges
      .map((range, originalIdx) => ({
        ...range,
        start24: convert12to24(range.startTime),
        end24: convert12to24(range.endTime),
        originalIdx,
      }))
      .sort((a, b) => a.start24.localeCompare(b.start24));

    for (let i = 0; i < sortedRanges.length - 1; i++) {
      const current = sortedRanges[i];
      const next = sortedRanges[i + 1];

      if (current.end24 > next.start24) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Time ranges overlap: ${current.startTime}-${current.endTime} conflicts with ${next.startTime}-${next.endTime}`,
          path: ["timeRanges", current.originalIdx],
        });
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: " ",
          path: ["timeRanges", next.originalIdx],
        });
      }
    }
  });

export const scheduleSchema = z
  .object({
    equipmentId: z.string().min(1, "Required"),
    schedules: z.array(scheduleItemSchema).min(1),
  })
  .superRefine((data, ctx) => {
    const dayUsageMap = new Map<
      WeekDay,
      { scheduleIndex: number; dayIndex: number }
    >();

    data.schedules.forEach((schedule, scheduleIndex) => {
      schedule.days.forEach((dayObj, dayIndex) => {
        const day = dayObj.day;

        if (dayUsageMap.has(day)) {
          const firstUsage = dayUsageMap.get(day)!;

          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: JSON.stringify({
              generalError: "Day already used",
              conflictingDay: day,
              conflictingSchedule: firstUsage.scheduleIndex + 1,
            }),
            path: ["schedules", scheduleIndex, "days"],
          });

          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "duplicate",
            path: ["schedules", scheduleIndex, "days", dayIndex, "day"],
          });
        } else {
          dayUsageMap.set(day, { scheduleIndex, dayIndex });
        }
      });
    });
  });
export type ScheduleFormData = z.infer<typeof scheduleSchema>;
