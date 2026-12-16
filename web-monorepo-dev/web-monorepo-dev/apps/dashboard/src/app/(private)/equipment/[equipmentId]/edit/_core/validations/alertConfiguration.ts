import {
  AlertConfiguration,
  AlertConfigurationPoints,
} from "@nclarityai/contracts";
import { z } from "zod";

export const alertConfigurationFormSchema: z.ZodType<
  AlertConfiguration,
  z.ZodTypeDef
> = z.object({
  point: z.nativeEnum(AlertConfigurationPoints).or(z.undefined()),
  recommended: z.number({
    coerce: true,
  }),
  current: z.number({
    coerce: true,
  }),
});
