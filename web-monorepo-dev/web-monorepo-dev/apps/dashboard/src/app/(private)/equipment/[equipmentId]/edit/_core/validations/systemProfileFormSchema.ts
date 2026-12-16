import { xEquipmentProfiles } from "@nclarityai/contracts";
import { z } from "zod";

export const systemProfileSchema = z
  .object({
    id: z.string().min(1, { message: "Profile ID is required" }),
    _id: z.string().default("custom"),
    profileName: z.string().or(z.undefined()),
    systemType: z.lazy(() => {
      return z.nativeEnum(xEquipmentProfiles.SystemProfileSystemType);
    }),
    meteringDeviceType: z.lazy(() => {
      return z.nativeEnum(xEquipmentProfiles.SystemProfileMeteringDeviceType);
    }),
    refrigerantId: z
      .string()
      .min(1, { message: "Refrigerant ID is required" })
      .transform((data) => parseInt(data)),
    condenserEfficiencyValue: z.lazy(() => {
      return z.nativeEnum(
        xEquipmentProfiles.SystemProfileCondenserEfficiencyValue,
      );
    }),
    condenserDTDCTOA: z
      .string()
      .min(1, { message: "Required" })
      .transform((data) => parseInt(data)),
    headPressureControlId: z
      .string()
      .min(1, { message: "Required" })
      .transform((data) => parseInt(data)),
    minCondTemperature: z
      .string()
      .or(z.undefined())
      .transform((data) => (data ? parseFloat(data) : undefined)),
    minCondPressure: z
      .string()
      .or(z.undefined())
      .transform((data) => (data ? parseFloat(data) : undefined)),
    pressureDifferential: z
      .string()
      .default("0")
      .transform((data) => parseFloat(data)),
    evaporatorEfficiencyValue: z.lazy(() => {
      return z.nativeEnum(
        xEquipmentProfiles.SystemProfileEvaporatorEfficiencyValue,
      );
    }),
    boxTemperature: z
      .string()
      .default("0")
      .transform((data) => parseFloat(data)),
    compressorCount: z
      .string()
      .min(1, { message: "Required" })
      .transform((data) => parseInt(data)),
    isDefault: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.headPressureControlId === 0) {
      return;
    }
    if (!data.minCondTemperature) {
      ctx.addIssue({
        code: "custom",
        message: "Minimum Condensing Temperature is required",
        path: ["minCondTemperature"],
      });
    }
    if (!data.minCondPressure) {
      ctx.addIssue({
        code: "custom",
        message: "Minimum Condensing Pressure is required",
        path: ["minCondPressure"],
      });
    }
  });
