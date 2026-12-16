import {
  ConditionalOperator,
  FrequencyDurationType,
  FrequencyOperator,
  RuleAlertSeverity,
  RuleCondition,
  RuleDispatcherAction,
  RuleInputSourceKey,
  RuleSetModifier,
  RuleTransformerKeyword,
  RuleType,
} from "@nclarityai/contracts";
import { ZodIssueCode, z } from "zod";

z.setErrorMap((issue, ctx) => {
  switch (issue.code) {
    case ZodIssueCode.invalid_enum_value:
      return {
        message: "This field is required",
      };

    case ZodIssueCode.invalid_type:
      return {
        message: "This field is required",
      };

    default:
      return {
        message: ctx.defaultError,
      };
  }
});

export const CalculatedValueLabelKeys = [
  "SLCSuperHeat-1",
  "SLCSuperHeat-2",
  "SLCSuperHeat-3",
  "SLCSuperHeat-4",
  "LLCSubCooling-1",
  "LLCSubCooling-2",
  "LLCSubCooling-3",
  "LLCSubCooling-4",
  "SLCSatTemp-1",
  "SLCSatTemp-2",
  "SLCSatTemp-3",
  "SLCSatTemp-4",
  "LLCSatTemp-1",
  "LLCSatTemp-2",
  "LLCSatTemp-3",
  "LLCSatTemp-4",
  "deltaT",
  "deltaH",
  "oawb",
  "rawb",
  "sawb",
  "estAirflow",
  "kBtuhTotal",
  "kBtuhSensible",
  "kBtuhLatent",
  "adjustedBTUPercent",
  "cop",
  "eer",
  "callForCool",
  "callForHeat",
  "rapercent",
  "oapercent",
] as const;

export const RuleValueEquipmentInfoValueKeys = [
  "systemType",
  "meteringDeviceType",
  "targetSuperheat",
  "nominalTonnage",
  "blowerType",
  "FurnaceType",
  "condenserPhase",
  "condenserNominalVoltage",
  "refrigerantType",
] as const;

export const RuleValueTargetValueKeys = [
  "targetSuctionPressureLow",
  "targetSuctionPressureHigh",
  "targetLiquidPressureLow",
  "targetLiquidPressureHigh",
  "targetSuperheatLow",
  "targetSuperheatHigh",
  "targetSubcoolLow",
  "targetSubcoolHigh",
  "targetAmperageLow",
  "targetAmperageHigh",
] as const;

export const RuleValueTelemetryValueKeys = [
  "spc-1",
  "llpc-1",
  "sltc-1",
  "lltc-1",
  "spc-2",
  "llpc-2",
  "sltc-2",
  "lltc-2",
  "spc-3",
  "llpc-3",
  "sltc-3",
  "lltc-3",
  "spc-4",
  "llpc-4",
  "sltc-4",
  "lltc-4",
  "tw",
  "ty",
  "watts",
  "pf",
  "oadb-1",
  "oarh-1",
  "radb-1",
  "rarh-1",
  "sadb-1",
  "sarh-1",
  "amps-1",
  "amps-2",
  "amps-3",
  "amps-all",
  "amps-any",
  "volts-1",
  "volts-2",
  "volts-3",
  "volts-all",
  "volts-any",
  "pc",
  "wrt",
  "wrp",
  "wst",
  "wsp",
  "ort",
  "ost",
  "orp",
  "osp",
  "madb-1",
  "marh-1",
] as const;

const inputValidationSchema = z
  .object({
    id: z.string().optional(),
    ruleSetGroupId: z.string().optional(),
    source: z.nativeEnum(RuleInputSourceKey),
    label: z.union([
      z.enum(RuleValueTelemetryValueKeys),
      z.enum(CalculatedValueLabelKeys),
      z.enum(RuleValueEquipmentInfoValueKeys),
      z.enum(RuleValueTargetValueKeys),
      z.string().min(1, { message: "Label cannot be empty" }),
    ]),
    transformer: z
      .nativeEnum(RuleTransformerKeyword)
      .or(z.literal("").transform((_value) => undefined))
      .or(z.undefined()),
    transformerSource: z.nativeEnum(RuleInputSourceKey).or(z.undefined()),
    transformerLabel: z.string().or(z.undefined()),
  })
  .superRefine((data, ctx) => {
    if (data.transformer) {
      if (!data.transformerSource || data.transformerSource) {
        const parsed = z
          .nativeEnum(RuleInputSourceKey)
          .or(z.undefined())
          .safeParse(data.transformerSource);

        if (!parsed.success) {
          parsed.error.errors.forEach((error) => {
            ctx.addIssue({
              code: ZodIssueCode.custom,
              message: error.message,
              path: ["transformerSource"],
            });
          });
        }
      }

      if (!data.transformerLabel) {
        const parsed = z
          .string()
          .or(z.undefined())
          .safeParse(data.transformerLabel);

        if (!parsed.success) {
          parsed.error.errors.forEach((error) => {
            ctx.addIssue({
              code: ZodIssueCode.custom,
              message: error.message,
              path: ["transformerLabel"],
            });
          });
        }
      }
    }
  });

const alertValidationSchema = z.object({
  name: z.string().min(1, {
    message: "Alert name cannot be empty",
  }),
  severity: z.nativeEnum(RuleAlertSeverity),
  dispatcherAction: z.nativeEnum(RuleDispatcherAction),
  recommendations: z.string().min(1, {
    message: "Alert recommendations cannot be empty",
  }),
  id: z.string().optional(),
  insightRuleId: z.string().optional(),
});

const ruleSetGroupValidationSchema = z.object({
  id: z.string().optional(),
  ruleSetId: z.string().optional(),
  input: inputValidationSchema,
  inputId: z.string().optional(),
  condition: z.nativeEnum(RuleCondition),
  conditionId: z.string().optional(),
  conditionInput: inputValidationSchema,
});

const frequencyValidationSchema = z
  .object({
    id: z.string().optional(),
    insightRuleId: z.string().optional(),
    times: z.number({ coerce: true }).min(1),
    operator: z.nativeEnum(FrequencyOperator).default(FrequencyOperator.Each),
    duration: z.number({ coerce: true }).min(1),
    durationType: z
      .nativeEnum(FrequencyDurationType)
      .default(FrequencyDurationType.Days),
  })
  .superRefine((data, ctx) => {
    if (!data) return;

    const { durationType, operator, times, duration } = data;
    const noValidation = ["NoCall", "CallForCool", "CallForHeat"];

    if (noValidation.includes(durationType)) return;

    // Conversion factors for duration types to minutes
    const durationInMinutes: Record<string, number> = {
      Minutes: 1,
      Hours: 60,
      Days: 1440,
      Weeks: 10080,
      Months: 43200,
    };

    const factor = durationInMinutes[durationType];

    if (!factor) return;

    const maxAllowed = operator === "Last" ? duration * factor : factor;

    if (maxAllowed !== undefined && times > maxAllowed) {
      ctx.addIssue({
        code: ZodIssueCode.custom,
        message: "Times cannot be more than duration.",
        path: ["times"],
      });
    }
  });

export const ruleCreationValidationSchema = z.object({
  conditionalOperator: z
    .nativeEnum(ConditionalOperator)
    .default(ConditionalOperator.AND),
  sets: z
    .array(
      z.object({
        setModifier: z
          .enum([RuleSetModifier.AllOf, RuleSetModifier.AnyOf])
          .default(RuleSetModifier.AllOf),
        groups: z.array(ruleSetGroupValidationSchema).min(1),
        id: z.string().optional(),
        insightRuleId: z.string().optional(),
      }),
    )
    .min(1),
  type: z.enum([RuleType.Static, RuleType.Trendy]).default(RuleType.Static),
  alert: alertValidationSchema,
  accountId: z.number({ coerce: true }),
  isActive: z.boolean().default(true),
  isDefault: z.boolean().default(false),
  frequency: frequencyValidationSchema.nullable(),
  frequencyId: z.string().nullable().optional(),
  isCbmEnabled: z.boolean().default(false),
  id: z.string().optional(),
});

export type RuleCreationValidationSchema = z.infer<
  typeof ruleCreationValidationSchema
>;
export type RuleCreationInputSchema = z.input<
  typeof ruleCreationValidationSchema
>;
export type RuleCreationOutputSchema = z.output<
  typeof ruleCreationValidationSchema
>;

export const defaultFrequencyValues = {
  times: 1,
  operator: FrequencyOperator.Each,
  duration: 1,
  durationType: FrequencyDurationType.Days,
};
