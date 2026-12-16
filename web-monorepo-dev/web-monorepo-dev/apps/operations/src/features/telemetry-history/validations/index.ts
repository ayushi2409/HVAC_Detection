import { z } from "zod";

const dateFrom = z
  .string({
    required_error: "This field is required",
    invalid_type_error: "This field is required",
  })
  .superRefine((value, ctx) => {
    if (!value) {
      ctx.addIssue({
        code: z.ZodIssueCode.invalid_string,
        validation: "datetime",
        message: "This field is required",
      });
    }

    const minDate = new Date(1626456753647);
    const maxDate = new Date();
    const formatter = new Intl.DateTimeFormat("en-US", {
      dateStyle: "long",
    });

    if (new Date(value) < minDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.invalid_date,
        message: `${formatter.format(
          minDate,
        )} is the minimum date available for any telemetry data`,
      });
    }

    if (new Date(value) > maxDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.invalid_date,
        message: "Date should be before today",
      });
    }
  });

export const telemetryHistoryFormSchema = z.object({
  corporateId: z.number({
    coerce: true,
    invalid_type_error: "This field is required",
    required_error: "This field is required",
  }),
  equipment: z
    .array(z.string().uuid())
    .min(1, "At least an equipment is required"),
  dateFrom,
  dateTo: z.string().or(z.undefined()),
  exportType: z.enum(["CSV", "SQL"]),
});

export type TelemetryHistoryFormValues = z.infer<
  typeof telemetryHistoryFormSchema
>;
