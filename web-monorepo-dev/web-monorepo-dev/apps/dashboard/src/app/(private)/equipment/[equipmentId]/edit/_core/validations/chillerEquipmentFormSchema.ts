import {
  SystemProfileSystemType,
  xEquipmentProfiles,
} from "@nclarityai/contracts";
import { z } from "zod";

import { CTRange } from "@/app/(private)/equipment/_core/service.client";

const chillerEquipmentInfoSystemSchema = z.object({
  Name: z.string().min(1),
  systemType: z.nativeEnum(xEquipmentProfiles.EquipmentInfoSystemType),
  nominalTonnage: z.number().min(1),
  ratedCapacity: z.number().min(1),
  chillerPhase: z.nativeEnum(xEquipmentProfiles.EquipmentInfoCondenserPhase),
  chillerVoltage: z.nativeEnum(
    xEquipmentProfiles.EquipmentInfoCondenserNominalVoltage,
  ),
  frequency: z.nativeEnum(xEquipmentProfiles.EquipmentInfoSystemFrequency),
});

export const chillerEquipmentInfoSchema = z.object({
  equipmentId: z.string().min(1),
  System: chillerEquipmentInfoSystemSchema,
  manufacturer: z.string().or(z.undefined()),
  serialNumber: z.string().or(z.undefined()),
});

export const chillerSystemProfileSchema = z.object({
  profileName: z.string().min(1),
  systemType: z.nativeEnum(SystemProfileSystemType),
  refMeteringDeviceType: z.nativeEnum(
    xEquipmentProfiles.SystemProfileMeteringDeviceType,
  ),
  refrigerantId: z.number(),
  numberOfRefrigerantCircuits: z.number().min(1),
  compressorType: z.nativeEnum(xEquipmentProfiles.CompressorType),
  capacityControl: z.nativeEnum(xEquipmentProfiles.CapacityControlType),
  oilLoop: z.boolean().or(z.undefined()),
});

export const chillerEquipmentFormSchema = z.object({
  equipmentInfo: chillerEquipmentInfoSchema,
  systemProfile: chillerSystemProfileSchema,
  equipmentAge: z.string().or(z.undefined()),
  ctRange: z.nativeEnum(CTRange),
  serialNumber: z.string().or(z.undefined()),
});

export type ChillerEquipmentInputFormShape = z.input<
  typeof chillerEquipmentFormSchema
>;
export type ChillerEquipmentOutputFormShape = z.output<
  typeof chillerEquipmentFormSchema
>;
