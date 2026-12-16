import {
  credentialSchema,
  type FormErrors,
  type FormValues,
} from "../types/types";

export function formatTenantId(value: string) {
  const hex = value.replace(/[^0-9a-fA-F]/g, "").slice(0, 32);

  return hex
    .replace(/^(.{8})(.+)$/, "$1-$2")
    .replace(/^(.{13})(.+)$/, "$1-$2")
    .replace(/^(.{18})(.+)$/, "$1-$2")
    .replace(/^(.{23})(.+)$/, "$1-$2");
}

export function validateField(
  field: keyof FormValues,
  value: string,
): string | undefined {
  const fieldSchema = credentialSchema.pick({ [field]: true });

  const result = fieldSchema.safeParse({
    [field]: value.trim(),
  });

  if (result.success) return undefined;

  return result.error.errors[0]?.message;
}

export function validateForm(values: FormValues): FormErrors {
  const result = credentialSchema.safeParse(values);

  if (result.success) return {};

  const errors: FormErrors = {};

  for (const err of result.error.errors) {
    const key = err.path[0] as keyof FormValues;

    if (!errors[key]) errors[key] = err.message;
  }

  return errors;
}
