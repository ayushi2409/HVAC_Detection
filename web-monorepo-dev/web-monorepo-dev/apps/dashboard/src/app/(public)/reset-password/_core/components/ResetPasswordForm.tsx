"use client";

import { Button, TextField, UiLink } from "@nclarity/ui";
import Link from "next/link";

import useResetPassword from "../hooks/useResetPassword";

/**
 * Client island for `/reset-password`: the new-password form only. The logo,
 * heading, copy, and Login link are server-rendered by the page. Reads the
 * single-use reset token from the URL (via the hook) — if it is absent the
 * link is invalid, so a recovery prompt is shown instead of an unusable form.
 */
function ResetPasswordForm() {
  const { form, mutation, onSubmit, hasToken } = useResetPassword();

  if (!hasToken) {
    return (
      <div className="mx-8 my-0 text-center">
        <p className="mb-4 text-sm text-gray-800">
          This password reset link is invalid or incomplete. Please request a
          new one.
        </p>
        <UiLink component={Link} href="/forgot-password">
          Request a new link
        </UiLink>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="mx-8 my-0">
        <TextField
          isFullWidth
          isRequired
          data-testid="reset-password-input"
          fieldSize="medium"
          label="New password"
          type="password"
          autoComplete="new-password"
          invalid={Boolean(form.formState.errors.newPassword)}
          helperText={form.formState.errors.newPassword?.message}
          disabled={mutation.isLoading}
          {...form.register("newPassword")}
        />
        <TextField
          isFullWidth
          isRequired
          data-testid="reset-password-confirm-input"
          fieldSize="medium"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          invalid={Boolean(form.formState.errors.confirmPassword)}
          helperText={form.formState.errors.confirmPassword?.message}
          disabled={mutation.isLoading}
          {...form.register("confirmPassword")}
        />
        <Button
          isFullWidth
          data-testid="reset-password-submit-button"
          type="submit"
          isLoading={mutation.isLoading}
          disabled={mutation.isLoading}
        >
          Reset password
        </Button>
      </div>
    </form>
  );
}

export default ResetPasswordForm;
