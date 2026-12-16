"use client";

import { LabeledSection, TextField } from "@nclarity/ui";
import { Controller } from "react-hook-form";

import { AccountAddress } from "@/app/(authorized)/accounts/_core/components/addressFields";
import { AccountFormAttributes } from "@/app/(authorized)/accounts/_core/validations/accountSchema";

export function AccountFields() {
  return (
    <LabeledSection
      className="bg-white shadow-sm"
      gutter="comfortable"
      label="Corporate details"
    >
      <Controller<AccountFormAttributes>
        name="companyName"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            required
            label="Corporate Name"
            name={field.name}
            value={field.value}
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <AccountAddress />
    </LabeledSection>
  );
}
