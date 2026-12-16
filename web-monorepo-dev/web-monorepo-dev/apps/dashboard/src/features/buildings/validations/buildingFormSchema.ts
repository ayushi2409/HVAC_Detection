import { z } from "zod";

const contactInfoSchema = z.object({
  name: z.string().min(1),

  email: z.string().email({ message: "Please enter a valid email address" }),

  phone: z.string().transform((value) => {
    const numericValue = value?.replace(/\D/g, "").slice(0, 10);

    return numericValue ?? null;
  }),
});

export const buildingFormValidationSchema = z.object({
  name: z.string().min(1, { message: "Please enter a name" }),
  address: z.string().min(1, { message: "Please enter an address" }),
  city: z.string().min(1, { message: "Please enter a city" }).optional(),
  state: z.string().min(1, { message: "Please enter a state" }).optional(),
  street: z.string().min(1, { message: "Please enter a street" }).optional(),
  zipcode: z.string().min(1, { message: "Please enter a zipcode" }),
  country: z.string().min(1, { message: "Please enter a country" }).optional(),
  longitude: z.number({
    coerce: true,
  }),
  latitude: z.number({
    coerce: true,
  }),
  showGeoLocation: z.string().optional(),
  contactInfo: contactInfoSchema,
  customerId: z.string().min(1, { message: "Please select a customer" }),
  regionId: z.string().min(1, { message: "Please select a region" }),
});

export type BuildingFormSchema = z.infer<typeof buildingFormValidationSchema>;
