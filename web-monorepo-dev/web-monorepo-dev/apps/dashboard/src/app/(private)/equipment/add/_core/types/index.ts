import { EquipmentType } from "@nclarityai/contracts";
import { z } from "zod";

export const pulseModels = [
  "804PL 4-Circuit Pulse Kit",
  "803PL 3-Circuit Pulse Kit",
  "802PL 2-Circuit Pulse Kit",
  "801PL Single Circuit Pulse Kit",
] as const;

export const equipmentAddFormPrerequisites = z.object({
  customerId: z.string().min(1, "Customer is required").uuid(),
  buildingId: z.string().min(1, "Building is required").uuid(),
  deviceId: z.string().optional(),
  kind: z
    .enum([EquipmentType.Chiller, EquipmentType.Packaged])
    .default(EquipmentType.Packaged),
});

export type EquipmentAddFormPrerequisites = z.infer<
  typeof equipmentAddFormPrerequisites
>;
