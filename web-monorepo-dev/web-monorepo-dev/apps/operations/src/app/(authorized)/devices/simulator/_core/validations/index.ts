import { z } from "zod";

export const telemetryValidationSchema = z.object({
  // Add validation for string keys
  fw: z.string().min(1).default("simulated"),
  mac: z.string().min(1).default("simulated"),
  // Add validation for number keys

  to: z.number({ coerce: true }).min(0).max(1),
  ts: z.number({ coerce: true }).default(Date.now()),
  tw: z.number({ coerce: true }).min(0).max(1),
  ty: z.number({ coerce: true }).min(0).max(1),
  watts: z.number({ coerce: true }).min(0),
  pf: z.number({ coerce: true }),
  rreason: z.number({ coerce: true }).optional(),

  "oadb-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "oarh-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "radb-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "rarh-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "madb-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "marh-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "sadb-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "sarh-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  // Add validation for circuit based keys
  "spc-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "llpc-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "sltc-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "lltc-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  // Add validation for phase based keys
  "volts-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "amps-1": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "volts-2": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "amps-2": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "volts-3": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "amps-3": z
    .number({ invalid_type_error: "This field must be a number" })
    .nullable(),
  "spc-2": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "llpc-2": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "sltc-2": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "lltc-2": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "spc-3": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "llpc-3": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "sltc-3": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "lltc-3": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "spc-4": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "llpc-4": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "sltc-4": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "lltc-4": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  // Add validation for evaporator based keys
  "spe-1": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "llpe-1": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "slte-1": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
  "llte-1": z
    .undefined()
    .or(
      z
        .number({ invalid_type_error: "This field must be a number" })
        .nullable(),
    ),
});

const optionalKeys = [
  "fw",
  "mac",
  "rreason",
  "ts",
  "llpe-1",
  "llte-1",
  "slte-1",
  "spe-1",
];

export const telemetryKeys = Object.keys(
  telemetryValidationSchema.shape,
).filter((item) => !optionalKeys.includes(item));

export type TelemetryValues = z.infer<typeof telemetryValidationSchema>;

export const simulationFormSchema = z.object({
  corporateId: z.number({ coerce: true }),
  equipmentId: z.string().min(1, "This field is required"),
  telemetry: z.array(telemetryValidationSchema),
});

export type SimulationFormValues = z.infer<typeof simulationFormSchema>;

export const simulationFormTelemetryDefaultValue: TelemetryValues = {
  mac: "simulated",
  to: 0,
  ts: Date.now(),
  tw: 0,
  ty: 1,
  watts: 9600,
  rreason: undefined,
  "amps-1": 21,
  "amps-2": 21,
  "amps-3": 21,
  fw: "simulated",
  "llpc-1": 321,
  "lltc-1": 31,
  "oadb-1": 27,
  "oarh-1": 75,
  pf: 0.82,
  "radb-1": 24,
  "rarh-1": 65,
  "madb-1": 24.5,
  "marh-1": 66.7,
  "sadb-1": 13,
  "sarh-1": 90,
  "sltc-1": 11,
  "spc-1": 101,
  "volts-1": 121,
  "volts-2": 121,
  "volts-3": 121,
  "llpc-2": 322,
  "spc-2": 102,
  "sltc-2": 13,
  "lltc-2": 32,
  "spc-3": 103,
  "llpc-3": 323,
  "sltc-3": 14,
  "lltc-3": 33,
  "spc-4": 104,
  "llpc-4": 324,
  "sltc-4": 15,
  "lltc-4": 34,
};
