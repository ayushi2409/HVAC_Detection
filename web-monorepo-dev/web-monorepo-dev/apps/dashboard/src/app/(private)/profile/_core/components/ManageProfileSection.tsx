"use client";

import { Button, IconButton, TextButton, TextField } from "@nclarity/ui";
import { PencilIcon } from "@heroicons/react/24/outline";
import React from "react";

import { formatPhoneNumber } from "@/features/customer-list/helpers";
import useProfileFields, { EditableField } from "../hooks/useProfileFields";
import {
  SettingsCard,
  SettingsRow,
  SettingsSectionHeader,
} from "./SettingsRow";

export function ManageProfileSection() {
  const {
    user,
    form,
    editingField,
    startEditing,
    cancelEditing,
    onSubmitField,
    isSaving,
    onSendPasswordReset,
    isSendingPasswordReset,
    formatPhoneInput,
  } = useProfileFields();

  const editAction = (field: EditableField, label: string) => (
    <IconButton
      variant="outlined"
      aria-label={`Edit ${label}`}
      data-testid={`profile-edit-${field}`}
      onClick={() => startEditing(field)}
    >
      <PencilIcon className="size-4" />
    </IconButton>
  );

  const editor = (field: EditableField, label: string) => (
    <form
      className="flex flex-col gap-2 sm:flex-row sm:items-center"
      onSubmit={onSubmitField}
    >
      <TextField
        isFullWidth
        aria-label={label}
        data-testid={`profile-input-${field}`}
        fieldSize="small"
        invalid={Boolean(form.formState.errors[field])}
        helperText={form.formState.errors[field]?.message}
        disabled={isSaving}
        className="max-w-xs"
        {...form.register(field, {
          onChange: (event) => {
            if (field !== "phoneNumber") return;

            // eslint-disable-next-line no-param-reassign
            event.target.value = formatPhoneInput(event.target.value);
          },
        })}
      />
      <div className="flex shrink-0 flex-row items-center gap-2">
        <Button
          data-testid={`profile-save-${field}`}
          variant="filled"
          type="submit"
          size="small"
          isLoading={isSaving}
          disabled={isSaving}
          className="bg-brand"
        >
          Save
        </Button>
        <TextButton
          type="button"
          variant="outlined"
          size="small"
          data-testid={`profile-cancel-${field}`}
          onClick={cancelEditing}
        >
          Cancel
        </TextButton>
      </div>
    </form>
  );

  return (
    <section data-testid="manage-profile-section">
      <SettingsSectionHeader
        title="Manage profile"
        description="Change your basic profile information."
      />

      <SettingsCard>
        <SettingsRow
          label="Full name"
          action={
            editingField === "fullName"
              ? undefined
              : editAction("fullName", "full name")
          }
        >
          {editingField === "fullName"
            ? editor("fullName", "Full name")
            : user?.displayName ?? "-"}
        </SettingsRow>

        <SettingsRow label="Email">
          <span data-testid="profile-email">{user?.email ?? "-"}</span>
        </SettingsRow>

        <SettingsRow
          label="Phone"
          action={
            editingField === "phoneNumber"
              ? undefined
              : editAction("phoneNumber", "phone number")
          }
        >
          {editingField === "phoneNumber"
            ? editor("phoneNumber", "Phone")
            : formatPhoneNumber(user?.phoneNumber ?? "") || "-"}
        </SettingsRow>

        <SettingsRow
          label="Password"
          action={
            <Button
              data-testid="profile-send-password-reset"
              variant="outlined"
              type="button"
              size="small"
              isLoading={isSendingPasswordReset}
              disabled={isSendingPasswordReset}
              onClick={onSendPasswordReset}
            >
              Send reset link
            </Button>
          }
        >
          We email you a secure link instead of taking a new password here.
        </SettingsRow>

        <SettingsRow isLast label="Role">
          <span data-testid="profile-role">{user?.role ?? "-"}</span>
        </SettingsRow>
      </SettingsCard>
    </section>
  );
}

export default ManageProfileSection;
