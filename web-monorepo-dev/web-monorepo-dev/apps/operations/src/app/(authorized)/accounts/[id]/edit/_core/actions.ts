"use server";

import { HTTPError } from "ky";
import { revalidatePath } from "next/cache";

import {
  AccountFormAttributes,
  accountSchema,
} from "@/app/(authorized)/accounts/_core/validations/accountSchema";
import { SsrHttpClient } from "@/core/services/SsrService";

export type EditAccountResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<keyof AccountFormAttributes, string>>;
    };

async function readApiMessage(error: HTTPError): Promise<string> {
  try {
    const body = (await error.response.json()) as { message?: string };

    return body.message ?? "";
  } catch {
    return "";
  }
}

export async function editAccountAction(
  accountId: number,
  values: AccountFormAttributes,
): Promise<EditAccountResult> {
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

  const { contactMobilePhone, mainUserId, ...rest } = parsed.data;
  const payload = {
    ...rest,
    id: accountId,
    mainUserId: mainUserId ? Number(mainUserId) : undefined,
    contactMobilePhone: contactMobilePhone
      ? `+${contactMobilePhone.replace(/[^\d]/g, "")}`
      : contactMobilePhone,
  };

  try {
    await SsrHttpClient.client.put(`v3/accounts/${accountId}`, {
      json: payload,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof HTTPError) {
      const message = await readApiMessage(error);

      if (message === "Account already exists") {
        return {
          ok: false,
          message: "Company name is already in use",
          fieldErrors: { companyName: "Company name is already in use" },
        };
      }
    }

    return { ok: false, message: "Unable to edit account, please try again" };
  }

  revalidatePath("/accounts");
  revalidatePath(`/accounts/${accountId}/edit`);

  return { ok: true };
}
