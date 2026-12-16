import { z } from "zod";

import { GetEquipmentSnapshot } from "../services/client";

export const selectBuildingFormPrerequisites = z.object({
  customerId: z.string().min(1, "Customer is required").uuid(),
  buildingId: z.string().min(1, "Building is required").uuid(),
});

export type EquipmentAddFormPrerequisites = z.infer<
  typeof selectBuildingFormPrerequisites
>;

export type Measures = {
  convert: boolean;
  multi: boolean;
  multiCkt: boolean;
  key: string;
  text: string;
  unitType: string;
};

export type SnapshotListItem = GetEquipmentSnapshot & { equipmentName: string };

export type CircuitIndex = 1 | 2 | 3 | 4;
