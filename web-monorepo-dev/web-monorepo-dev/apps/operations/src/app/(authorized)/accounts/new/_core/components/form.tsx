"use client";

import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";

import { AccountFormLayout } from "@/app/(authorized)/accounts/_core/components/accountFormLayout";
import {
  AccountFormAttributes,
  accountSchema,
  emptyAccountValues,
} from "@/app/(authorized)/accounts/_core/validations/accountSchema";
import { createAccountAction } from "@/app/(authorized)/accounts/new/_core/actions";

export function AddAccountForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<AccountFormAttributes>({
    defaultValues: emptyAccountValues,
    resolver: zodResolver(accountSchema),
  });

  const onSubmit = async (values: AccountFormAttributes) => {
    const toastId = toast.loading("Creating account");
    const result = await createAccountAction(values);

    if (!result.ok) {
      Object.entries(result.fieldErrors ?? {}).forEach(([field, message]) => {
        form.setError(field as keyof AccountFormAttributes, {
          type: "server",
          message,
        });
      });

      toast.error(result.message, { id: toastId });

      return;
    }

    toast.success(
      "Account created. The contact gets an email to set their password.",
      { id: toastId },
    );
    form.reset();
    await queryClient.invalidateQueries({ queryKey: ["corporate", "list"] });
    router.push("/accounts");
  };

  return (
    <FormProvider {...form}>
      <AccountFormLayout
        submitLabel="Create corporate"
        onCancel={() => router.push("/accounts")}
        onSubmit={onSubmit}
      />
    </FormProvider>
  );
}
