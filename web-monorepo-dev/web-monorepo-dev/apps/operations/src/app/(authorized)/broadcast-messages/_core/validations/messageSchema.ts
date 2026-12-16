import {
  BroadcastMessageChannel,
  BroadcastMessageSeverity,
} from "@nclarityai/contracts";
import { z } from "zod";

export const BroadcastMessageSchema = z
  .object({
    title: z.string().min(1).max(255),
    severity: z.nativeEnum(BroadcastMessageSeverity),
    channel: z.nativeEnum(BroadcastMessageChannel),
    scheduleStartAt: z.string().min(1),
    scheduleEndAt: z.string().min(1),
    message: z.string().min(1),
  })
  .refine(
    ({ scheduleStartAt, scheduleEndAt }) => {
      return new Date(scheduleEndAt) >= new Date(scheduleStartAt);
    },
    {
      message: "End date must be after start date",
      path: ["scheduleEndAt"],
    },
  )
  .refine(
    ({ scheduleStartAt }) => {
      const today = new Date().toISOString().slice(0, 10);
      const start = new Date(scheduleStartAt).toISOString().slice(0, 10);

      return start >= today;
    },
    {
      message: "Start date cannot be in the past",
      path: ["scheduleStartAt"],
    },
  );

export type BroadcastMessageFormValues = z.infer<typeof BroadcastMessageSchema>;
