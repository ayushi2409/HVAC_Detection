"use server";

import { HTTPError } from "ky";
import { revalidatePath } from "next/cache";

import {
  AccountFormAttributes,
  accountSchema,
} from "@/app/(authorized)/accounts/_core/validations/accountSchema";
import { SsrHttpClient } from "@/core/services/SsrService";

export type CreateAccountResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<keyof AccountFormAttributes, string>>;
    };

const DUPLICATE_FIELD: Record<
  string,
  { field: keyof AccountFormAttributes; message: string }
> = {
  "Accounts - User already exists": {
    field: "contactEmail",
    message: "Email is already in use",
  },
  "Accounts - Account already exists": {
    field: "companyName",
    message: "Company name is already in use",
  },
};

async function readApiMessage(error: HTTPError): Promise<string> {
  try {
    const body = (await error.response.json()) as { message?: string };

    return body.message ?? "";
  } catch {
    return "";
  }
}

export async function createAccountAction(
  values: AccountFormAttributes,
): Promise<CreateAccountResult> {
  const parsed = accountSchema.safeParse(values);

  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof AccountFormAttributes, string>> =
      {};

    parsed.error.issues.forEach((issue) => {
      const field = issue.path[0] as keyof AccountFormAttributes | undefined;

      if (field && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    });

    return { ok: false, message: "Check the highlighted fields", fieldErrors };
  }

  const { contactMobilePhone, ...rest } = parsed.data;
  const payload = {
    ...rest,
    contactMobilePhone: contactMobilePhone
      ? `+${contactMobilePhone.replace(/[^\d]/g, "")}`
      : contactMobilePhone,
  };

  try {
    await SsrHttpClient.client.post("v3/accounts", {
      json: payload,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof HTTPError) {
      const message = await readApiMessage(error);
      const duplicate = DUPLICATE_FIELD[message];

      if (duplicate) {
        return {
          ok: false,
          message: duplicate.message,
          fieldErrors: { [duplicate.field]: duplicate.message },
        };
      }

      if (error.response.status === 503) {
        return {
          ok: false,
          message:
            "The identity provider is unavailable. Nothing was created, please try again shortly.",
        };
      }
    }

    return { ok: false, message: "Unable to create account, please try again" };
  }

  revalidatePath("/accounts");

  return { ok: true };
}
