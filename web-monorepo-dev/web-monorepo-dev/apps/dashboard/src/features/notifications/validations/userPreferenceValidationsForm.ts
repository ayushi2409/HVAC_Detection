import { WeekDay } from "@nclarityai/contracts";
import { z } from "zod";

export const INITIAL_TIME_SLOT = {
  id: "",
  utcOffset: 0,
  fromTime: "09:00",
  toTime: "17:59",
};

export const SCHEDULE_DEFAULTS = Object.values(WeekDay).map((dayOfWeek) => ({
  dayOfWeek: dayOfWeek,
  enabled: false,
  times: [
    {
      ...INITIAL_TIME_SLOT,
      dayOfWeek: dayOfWeek,
    },
  ],
}));

export const NOTIFICATION_SEVERITIES = [
  "General",
  "Moderate",
  "Critical",
] as const;

export type NotificationSeverity = (typeof NOTIFICATION_SEVERITIES)[number];

const ScheduleItem = z.object({
  id: z.string().or(z.undefined()),
  utcOffset: z.number(),
  dayOfWeek: z.nativeEnum(WeekDay),
  toTime: z.string(),
  fromTime: z.string(),
});

const Schedule = z.object({
  id: z.string().or(z.undefined()),
  dayOfWeek: z.nativeEnum(WeekDay),
  utcOffset: z.number(),
  enabled: z.boolean(),
  times: z.array(ScheduleItem),
});

const insightsSchema = z.object({
  id: z.string().or(z.undefined()),
  mongoRuleId: z.string(),
  name: z.string(),
  severity: z.string(),
  enabled: z.boolean(),
});

const equipmentItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  pulseId: z.string(),
  enabled: z.boolean(),
});

const buildingSchema = z.object({
  name: z.string(),
  id: z.string(),
  enabled: z.boolean(),
  equipment: z.array(equipmentItemSchema).or(z.undefined()),
});

const customerWithEquipmentSchema = z.object({
  name: z.string(),
  id: z.string(),
  enabled: z.boolean(),
  buildings: z.array(buildingSchema).or(z.undefined()),
});

export const userPreferencesSchema = z.object({
  emailNotify: z.boolean().or(z.undefined()),
  utcOffset: z.string().optional(),
  schedules: z
    .object({
      Sunday: Schedule.or(z.undefined()),
      Monday: Schedule.or(z.undefined()),
      Tuesday: Schedule.or(z.undefined()),
      Wednesday: Schedule.or(z.undefined()),
      Thursday: Schedule.or(z.undefined()),
      Friday: Schedule.or(z.undefined()),
      Saturday: Schedule.or(z.undefined()),
    })
    .or(z.undefined()),
  selectedEquipment: z.array(customerWithEquipmentSchema).or(z.undefined()),
  activeSeverityGeneral: z.boolean().or(z.undefined()),
  activeSeverityModerate: z.boolean().or(z.undefined()),
  activeSeverityCritical: z.boolean().or(z.undefined()),
  autonomousSeverities: z.array(z.enum(NOTIFICATION_SEVERITIES)),
  insights: z.array(insightsSchema).or(z.undefined()),
});

const userPreferencesCreationPayloadSchema = z.object({
  emailNotify: z.boolean().or(z.undefined()),
  schedule: z.array(ScheduleItem.partial()).or(z.undefined()),
  insights: z.array(insightsSchema).or(z.undefined()),
  selectedEquipment: z.array(z.string()).or(z.undefined()),
  aiSeverities: z.array(z.enum(NOTIFICATION_SEVERITIES)).or(z.undefined()),
});

export type UserPreferencesCreationPayloadSchema = z.infer<
  typeof userPreferencesCreationPayloadSchema
>;

export type UserPreferencesFormValues = z.infer<typeof userPreferencesSchema>;
export type ScheduleFormValues = z.infer<typeof Schedule>;
export type ScheduleItemFormValues = z.infer<typeof ScheduleItem>;

export type EquipmentClassified = z.infer<typeof customerWithEquipmentSchema>;
export type EquipmentItem = z.infer<typeof equipmentItemSchema>;
export type BuildingClassified = z.infer<typeof buildingSchema>;
export type CustomerClassified = z.infer<typeof customerWithEquipmentSchema>;

export const DEFAULT_SCHEDULES = Object.values(WeekDay).map((day) => ({
  utcOffset: 0,
  dayOfWeek: day,
  fromTime: "00:00",
  toTime: "23:59",
}));
