import { z } from "zod";

export const repairTaskFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  flagIds: z.array(z.string()),
  description: z.string().optional(),
});

export type RepairTaskFormValues = z.infer<typeof repairTaskFormSchema>;
