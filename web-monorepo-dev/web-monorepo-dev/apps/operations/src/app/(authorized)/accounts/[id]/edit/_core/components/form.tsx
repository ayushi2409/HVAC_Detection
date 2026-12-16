"use client";

import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";

import { editAccountAction } from "@/app/(authorized)/accounts/[id]/edit/_core/actions";
import { AccountFormLayout } from "@/app/(authorized)/accounts/_core/components/accountFormLayout";
import {
  AccountFormAttributes,
  accountSchema,
} from "@/app/(authorized)/accounts/_core/validations/accountSchema";

type EditAccountFormProps = {
  accountId: number;
  initialValues: AccountFormAttributes;
};

export function EditAccountForm(props: EditAccountFormProps) {
  const { accountId, initialValues } = props;
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<AccountFormAttributes>({
    defaultValues: initialValues,
    resolver: zodResolver(accountSchema),
  });

  const onSubmit = async (values: AccountFormAttributes) => {
    const toastId = toast.loading("Updating account");
    const result = await editAccountAction(accountId, values);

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

    toast.success("Account updated successfully", { id: toastId });
    await queryClient.invalidateQueries({ queryKey: ["corporate", "list"] });
    router.push("/accounts");
  };

  return (
    <FormProvider {...form}>
      <AccountFormLayout
        editingMode
        accountId={accountId}
        submitLabel="Save changes"
        onCancel={() => router.push("/accounts")}
        onSubmit={onSubmit}
      />
    </FormProvider>
  );
}
