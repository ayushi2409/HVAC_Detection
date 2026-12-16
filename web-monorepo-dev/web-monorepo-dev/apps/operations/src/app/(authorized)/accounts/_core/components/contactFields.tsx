"use client";

import { LabeledSection, TextField } from "@nclarity/ui";
import { Controller } from "react-hook-form";

import { SelectAccountOwner } from "@/app/(authorized)/accounts/_core/components/selectAccountOwner";
import { AccountFormAttributes } from "@/app/(authorized)/accounts/_core/validations/accountSchema";
import {
  formatPhoneNumber,
  removePhoneNumberFormat,
} from "@/helpers/phoneNumberFormatter";

type ContactFieldsProps = {
  editingMode?: boolean;
  accountId?: number;
};

export function ContactFields(props: ContactFieldsProps) {
  const { editingMode = false, accountId } = props;

  return (
    <LabeledSection
      className="bg-white shadow-sm"
      gutter="comfortable"
      label="Primary contact"
    >
      {editingMode ? (
        <p className="mb-4 mt-0 text-sm text-gray-600">
          These details belong to the contact&apos;s own user record and are
          changed from the Users page.
        </p>
      ) : (
        <p className="mb-4 mt-0 text-sm text-gray-600">
          This person becomes the corporate&apos;s first administrator. They
          receive an email inviting them to set their own password.
        </p>
      )}

      {editingMode && accountId ? (
        <SelectAccountOwner accountId={accountId} />
      ) : null}

      <Controller<AccountFormAttributes>
        name="contactName"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            label="Contact Name"
            name={field.name}
            value={field.value}
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            required={!editingMode}
            disabled={editingMode}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Controller<AccountFormAttributes>
        name="contactEmail"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            label="Contact Email"
            name={field.name}
            value={field.value}
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            required={!editingMode}
            disabled={editingMode}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Controller<AccountFormAttributes>
        name="contactMobilePhone"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            label="Contact Phone"
            name={field.name}
            value={formatPhoneNumber(field.value?.toString() ?? "")}
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            disabled={editingMode}
            onBlur={field.onBlur}
            onChange={(event) =>
              field.onChange(removePhoneNumberFormat(event.target.value))
            }
          />
        )}
      />
    </LabeledSection>
  );
}
