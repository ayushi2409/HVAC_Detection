import { z } from "zod";

export const createTaskFormSchema = z.object({
  title: z.string().trim().min(1, "Task title is required"),
  buildingId: z.string().min(1, "Building is required"),
  equipmentId: z.string().min(1, "Equipment is required"),
  description: z.string().trim().optional(),
  jobId: z.string().optional(),
});

export type CreateTaskFormValues = z.infer<typeof createTaskFormSchema>;
