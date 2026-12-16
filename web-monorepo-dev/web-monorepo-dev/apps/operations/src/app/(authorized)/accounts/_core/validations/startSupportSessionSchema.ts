import { z } from "zod";

export const StartSupportSessionSchema = z.object({
  targetCustomerUserId: z.string().min(1, "Select the user to act as"),
  reason: z
    .string()
    .trim()
    .min(1, "A reason is required to start a support session")
    .max(500, "Keep the reason under 500 characters"),
});

export type StartSupportSessionFormValues = z.infer<
  typeof StartSupportSessionSchema
>;
