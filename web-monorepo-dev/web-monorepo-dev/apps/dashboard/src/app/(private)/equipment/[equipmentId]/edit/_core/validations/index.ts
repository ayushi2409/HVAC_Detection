import { z } from "zod";

import { CTRange } from "@/app/(private)/equipment/_core/service.client";
import { alertConfigurationFormSchema } from "./alertConfiguration";
import { equipmentInfoFormSchema } from "./equipmentInfoFormSchema";
import { systemProfileSchema } from "./systemProfileFormSchema";

export const equipmentFormSchema = z.object({
  systemInformation: systemProfileSchema,
  equipmentInfo: equipmentInfoFormSchema,
  alertConfiguration: z.undefined().or(z.array(alertConfigurationFormSchema)),
  oaSensorOptional: z.enum(["weather", "sensors"]).default("sensors"),
  voltsSensorOptional: z.enum(["voltage", "sensors"]).default("sensors"),
  ts_inservice: z.string().or(z.undefined()),
  isDefaultProfile: z.boolean(),
  ctRange: z.nativeEnum(CTRange),
  serialNumber: z.string().or(z.undefined()),
});

export type EquipmentProfileInputFormShape = z.input<
  typeof equipmentFormSchema
>;
export type EquipmentProfileOutputFormShape = z.output<
  typeof equipmentFormSchema
>;
