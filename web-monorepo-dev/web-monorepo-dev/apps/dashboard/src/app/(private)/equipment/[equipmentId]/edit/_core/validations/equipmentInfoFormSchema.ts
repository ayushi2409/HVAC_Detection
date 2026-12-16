import {
  EquipmentInfoCondenserNominalVoltage,
  EquipmentInfoCondenserPhase,
  EquipmentInfoFurnace,
  EquipmentInfoIncludes,
  xEquipmentProfiles,
} from "@nclarityai/contracts";
import { ZodIssueCode, z } from "zod";

type Replace<T, K extends keyof T, V> = Omit<T, K> & Record<K, V>;

export type ModifiedEquipmentInfoFurnace = Replace<
  EquipmentInfoFurnace,
  "ratedOutput" | "Phase" | "NominalVoltage",
  {
    valueRatedOutput: number;
    valuePhase: EquipmentInfoCondenserPhase;
    valueNominalVoltage: EquipmentInfoCondenserNominalVoltage;
  }
>;

z.setErrorMap((issue, ctx) => {
  if (issue.code === ZodIssueCode.invalid_enum_value) {
    return {
      message: `Value must be on of ${issue.options.join(", ")}`,
    };
  }

  return {
    message: ctx.defaultError,
  };
});

const condenserFormSchema: z.ZodType<
  xEquipmentProfiles.EquipmentInfoCondenser,
  z.ZodTypeDef
> = z.object({
  Phase: z.nativeEnum(xEquipmentProfiles.EquipmentInfoCondenserPhase, {
    invalid_type_error: "Condenser Phase must be one of ${values}",
  }),
  NominalVoltage: z.nativeEnum(
    xEquipmentProfiles.EquipmentInfoCondenserNominalVoltage,
  ),
  Manufacturer: z.string().or(z.undefined()),
  ModelNumber: z.string().or(z.undefined()),
  SerialNumber: z.string().or(z.undefined()),
});

// we eventually will give support to split systems, for now let's
// leave it commented
// const splitSystemEquipmentInfoSchema = z.object({
//   systemType: z.literal(EquipmentInfoSystemType.Split),
//   Name: z.string().min(1),
//   installedLineLength: z.number().or(z.undefined()),
//   nominalTonnage: z.number({
//     coerce: true,
//     invalid_type_error: "Nominal Tonnage is invalid",
//     required_error: "Nominal Tonnage is required",
//   }),
//   ratedTesp: z.number().or(z.undefined()),
//   ratedAirflow: z.number().or(z.undefined()),
//   ratedCapacity: z.number({
//     invalid_type_error: "Rated Capacity is required",
//     required_error: "Rated Capacity is required",
//   }),
//   geoTag: z.undefined().or(
//     z.object({
//       lat: z.number().or(z.undefined()),
//       lng: z.number().or(z.undefined()),
//     }),
//   ),
//   includes: z
//     .nativeEnum(EquipmentInfoIncludes)
//     .or(z.literal(false))
//     .or(z.undefined()),
//   frequency: z.nativeEnum(EquipmentInfoSytemFrequency),
//   refNamePlateCharge: z.number().or(z.undefined()),
//   lineSet: z.number().or(z.undefined()),
//   cooling: z.boolean().or(z.undefined()),
//   ifmPhase: z.nativeEnum(EquipmentInfoIfmPhase),
//   ifmVoltage: z.nativeEnum(EquipmentInfoIfmVoltage),
//   equipmentLocationImage: z.string().or(z.undefined()),
//   furnaceUnitType: z.nativeEnum(FurnaceUnitType).or(z.undefined()),
// });

const packageEquipmentInfoSystem = z.object({
  systemType: z.literal(xEquipmentProfiles.EquipmentInfoSystemType.Package),
  Name: z.string().min(1),
  nominalTonnage: z
    .string({
      invalid_type_error: "Nominal Tonnage is invalid",
      required_error: "Nominal Tonnage is required",
    })
    .min(1)
    .transform((data) => parseFloat(data)),
  ratedAirflow: z
    .string()
    .transform((data) => (data ? parseFloat(data) : undefined))
    .or(z.undefined()),
  ratedCapacity: z
    .string({
      invalid_type_error: "Rated Capacity is required",
      required_error: "Rated Capacity is required",
    })
    .min(1)
    .transform((data) => parseFloat(data)),
  blowerType: z.lazy(() => {
    return z.nativeEnum(xEquipmentProfiles.EquipmentInfoBlowerType);
  }),
  blowerVoltage: z.lazy(() => {
    return z.nativeEnum(
      xEquipmentProfiles.EquipmentInfoCondenserNominalVoltage,
    );
  }),
  includes: z
    .nativeEnum(xEquipmentProfiles.EquipmentInfoIncludes)
    .or(z.literal(false))
    .or(z.undefined()),
  frequency: z.lazy(() => {
    return z.nativeEnum(xEquipmentProfiles.EquipmentInfoSystemFrequency);
  }),
  furnaceUnitType: z
    .lazy(() => {
      return z.nativeEnum(xEquipmentProfiles.FurnaceUnitType);
    })
    .or(z.undefined()),
});

const furnaceFormSchema = z.object({
  Phase: z
    .nativeEnum(xEquipmentProfiles.EquipmentInfoCondenserPhase)
    .or(z.undefined())
    .refine((val) => val !== undefined, {
      message: "Furnace Phase is required",
    }),
  NominalVoltage: z
    .nativeEnum(xEquipmentProfiles.EquipmentInfoCondenserNominalVoltage)
    .or(z.undefined())
    .refine((val) => val !== undefined, {
      message: "Furnace Voltage is required",
    }),
  ratedOutput: z
    .string()
    .min(1, "Rated Output is required")
    .transform((val) => parseFloat(val))
    .or(z.undefined())
    .refine((val) => val !== undefined, {
      message: "Rated Output is required",
    }),
  tempRise: z
    .object({
      value1: z
        .string()
        .min(1, "Temp Rise From is required")
        .transform((val) => parseFloat(val)),
      value2: z
        .string()
        .min(1, "Temp Rise To is required")
        .transform((val) => parseFloat(val)),
    })
    .or(z.undefined()),
});

export const equipmentInfoFormSchema = z
  .object({
    equipmentId: z.string().min(1),
    kind: z.nativeEnum(xEquipmentProfiles.ProfileDataKind),
    System: packageEquipmentInfoSystem,
    Condenser: condenserFormSchema,
    Furnace: furnaceFormSchema.or(z.undefined()),
  })
  .superRefine((equipmentInfo, ctx) => {
    const includesFurnace =
      equipmentInfo.System.includes === EquipmentInfoIncludes["Furnace"];

    if (includesFurnace && equipmentInfo.Furnace) {
      if (!equipmentInfo.Furnace.tempRise?.value1) {
        ctx.addIssue({
          code: z.ZodIssueCode.invalid_type,
          message: "Allowable Temperature Rise From",
          expected: z.ZodParsedType.number,
          received: z.ZodParsedType.undefined,
          path: ["Furnace", "tempRise", "value1"],
        });
      }

      if (!equipmentInfo.Furnace.tempRise?.value2) {
        ctx.addIssue({
          code: z.ZodIssueCode.invalid_type,
          message: "Allowable Temperature Rise To",
          expected: z.ZodParsedType.number,
          received: z.ZodParsedType.undefined,
          path: ["Furnace", "tempRise", "value2"],
        });
      }

      if (!equipmentInfo.Furnace.ratedOutput) {
        ctx.addIssue({
          code: z.ZodIssueCode.invalid_type,
          message: "Rated Output",
          expected: z.ZodParsedType.number,
          received: z.ZodParsedType.undefined,
          path: ["Furnace", "ratedOutput"],
        });
      }

      if (!equipmentInfo.Furnace.Phase) {
        ctx.addIssue({
          code: z.ZodIssueCode.invalid_type,
          message: "Phase",
          expected: z.ZodParsedType.number,
          received: z.ZodParsedType.undefined,
          path: ["Furnace", "Phase"],
        });
      }

      if (!equipmentInfo.Furnace.NominalVoltage) {
        ctx.addIssue({
          code: z.ZodIssueCode.invalid_type,
          message: "Nominal Voltage",
          expected: z.ZodParsedType.number,
          received: z.ZodParsedType.undefined,
          path: ["Furnace", "NominalVoltage"],
        });
      }
    }
  });
