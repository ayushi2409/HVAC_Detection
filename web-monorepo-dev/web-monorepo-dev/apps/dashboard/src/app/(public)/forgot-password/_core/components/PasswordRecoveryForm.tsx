"use client";

import { Button, TextField } from "@nclarity/ui";

import usePasswordRecovery from "../hooks/usePasswordRecovery";

/**
 * Client island for `/forgot-password`: the interactive email form only. The
 * logo, heading, intro copy, and Login link are server-rendered by the page.
 * On success the form is replaced by the neutral confirmation message.
 */
function PasswordRecoveryForm() {
  const { form, mutation, onSubmit, submitted, confirmationMessage } =
    usePasswordRecovery();

  if (submitted) {
    return (
      <p
        data-testid="recovery-confirmation"
        className="mb-8 mt-4 px-2 text-center text-sm text-gray-800"
      >
        {confirmationMessage}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="mx-8 my-0">
        <TextField
          isFullWidth
          isRequired
          data-testid="recovery-email-input"
          fieldSize="medium"
          label="Email"
          type="email"
          invalid={Boolean(form.formState.errors.email)}
          helperText={form.formState.errors.email?.message}
          disabled={mutation.isLoading}
          {...form.register("email")}
        />
        <Button
          isFullWidth
          data-testid="recovery-submit-button"
          type="submit"
          isLoading={mutation.isLoading}
          disabled={mutation.isLoading}
        >
          Send
        </Button>
      </div>
    </form>
  );
}

export default PasswordRecoveryForm;
