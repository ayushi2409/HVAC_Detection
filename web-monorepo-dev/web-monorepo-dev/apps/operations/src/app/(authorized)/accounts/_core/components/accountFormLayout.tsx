"use client";

import { Button } from "@nclarity/ui";
import { SubmitHandler, useFormContext } from "react-hook-form";

import { AccountFields } from "@/app/(authorized)/accounts/_core/components/accountFields";
import { ContactFields } from "@/app/(authorized)/accounts/_core/components/contactFields";
import { AccountFormAttributes } from "@/app/(authorized)/accounts/_core/validations/accountSchema";

type AccountFormLayoutProps = {
  onSubmit: SubmitHandler<AccountFormAttributes>;
  onCancel: () => void;
  editingMode?: boolean;
  accountId?: number;
  submitLabel?: string;
};

export function AccountFormLayout(props: AccountFormLayoutProps) {
  const { handleSubmit, formState } = useFormContext<AccountFormAttributes>();
  const {
    onSubmit,
    onCancel,
    editingMode = false,
    accountId,
    submitLabel = "Save",
  } = props;
  const isBusy = formState.isSubmitting;

  return (
    <form noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)}>
      <AccountFields />
      <ContactFields editingMode={editingMode} accountId={accountId} />

      <div className="mt-8 flex gap-3">
        <Button type="submit" className="min-w-28" disabled={isBusy}>
          {submitLabel}
        </Button>
        <Button
          type="button"
          variant="outlined"
          className="min-w-28"
          disabled={isBusy}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
