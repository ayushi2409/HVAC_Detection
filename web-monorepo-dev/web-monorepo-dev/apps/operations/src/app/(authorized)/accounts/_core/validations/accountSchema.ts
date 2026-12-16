import { z } from "zod";

export const accountSchema = z.object({
  companyName: z.string().min(1, "Company Name is required"),
  contactName: z.string().min(1, "Contact Name is required"),
  contactEmail: z
    .string()
    .email("Enter a valid email")
    .min(1, "Contact Email is required"),
  city: z.string().min(1, "City is required"),
  contactMobilePhone: z
    .string()
    .max(17)
    .transform((value) => {
      if (value) {
        return value.replace(/[^0-9]/g, "");
      }

      return value;
    }),
  address1: z.string().min(1, "Address is required"),
  address2: z.string().or(z.undefined()),
  zip: z.string().or(z.undefined()),
  state: z.string().or(z.undefined()),
  mainUserId: z.string().or(z.undefined()),
});

export type AccountFormAttributes = z.infer<typeof accountSchema>;

export const emptyAccountValues: AccountFormAttributes = {
  companyName: "",
  contactName: "",
  contactEmail: "",
  city: "",
  contactMobilePhone: "",
  address1: "",
  address2: "",
  zip: "",
  state: "",
  mainUserId: "",
};
