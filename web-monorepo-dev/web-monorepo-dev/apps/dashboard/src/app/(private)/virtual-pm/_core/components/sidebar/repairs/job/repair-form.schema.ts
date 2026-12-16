import { z } from "zod";

export const repairFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  equipmentId: z.string().min(1, "Equipment is required"),
  serviceAgreementId: z.string().min(1, "Service Agreement ID is required"),
  buildOpsDepartmentId: z.string().min(1, "Department is required"),
  jobTypeId: z.string().min(1, "Job Type is required"),
  description: z.string().optional(),
});

export type RepairFormValues = z.infer<typeof repairFormSchema>;
