import { z } from "zod";

import { JobInitialStatus } from "../types/create-job";

export const jobFormSchema = z.object({
  title: z.string().trim().min(1, "Job title is required"),
  buildingId: z.string().min(1, "Building is required"),
  equipmentId: z.string().min(1, "Equipment is required"),
  serviceAgreementId: z.string().min(1, "Service Agreement ID is required"),
  buildOpsJobTypeId: z.string().min(1, "Job Type is required"),
  requestedInitialStatus: z.enum([
    JobInitialStatus.OPEN,
    JobInitialStatus.ON_HOLD,
  ]),
  buildOpsDepartmentId: z.string().min(1, "Department is required"),
  description: z.string().optional(),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;
