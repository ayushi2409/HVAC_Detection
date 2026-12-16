import { z } from "zod";

export const accountUpdateValidationSchema = z
  .object({
    displayName: z.string().min(1, "Display name is required"),
    emailAddress: z.string().email("Invalid email address"),
    newPassword: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

export type AccountUpdateFormValues = z.infer<
  typeof accountUpdateValidationSchema
>;
