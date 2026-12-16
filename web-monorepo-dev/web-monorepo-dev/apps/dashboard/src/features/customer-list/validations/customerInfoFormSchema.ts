import { z } from "zod";

export const optionalTextInput = (schema: z.ZodString) =>
  z
    .union([z.string().nullable(), z.undefined()])
    .refine((val) => !val || schema.safeParse(val).success)
    .transform((value) => (!value ? null : value));

export const emailInputSchema = optionalTextInput(z.string().email());

export const formCustomerSchema = z.object({
  name: z.string().min(1, { message: "Please enter a company name" }),
  representative: optionalTextInput(
    z.string().min(1, {
      message: "Please enter a representative name",
    }),
  ),
  phone: optionalTextInput(z.string()).transform((value) => {
    const numericValue = value?.replace(/\D/g, "").slice(0, 10);

    return numericValue ?? null;
  }),
  email: emailInputSchema,
});

export type FormCustomer = z.infer<typeof formCustomerSchema>;
