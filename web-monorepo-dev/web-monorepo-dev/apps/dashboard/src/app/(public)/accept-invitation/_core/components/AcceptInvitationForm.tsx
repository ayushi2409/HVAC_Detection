"use client";

import { Button, TextField } from "@nclarity/ui";
import clsx from "classnames";
import React from "react";

import useAcceptInvitation from "../hooks/useAcceptInvitation";

function AcceptInvitationForm() {
  const { form, invitation, acceptMutation, onSubmit, hasToken } =
    useAcceptInvitation();

  if (!hasToken || invitation.isError) {
    return (
      <p
        data-testid="invitation-invalid"
        className="mb-4 px-2 text-center text-sm text-gray-800"
      >
        This invitation link is no longer valid. Ask your administrator to send
        a new one.
      </p>
    );
  }

  if (invitation.isLoading) {
    return (
      <p className="mb-4 px-2 text-center text-sm text-gray-800">
        Checking your invitation...
      </p>
    );
  }

  const details = invitation.data?.data;

  return (
    <React.Fragment>
      {details?.companyName ? (
        <p className="mb-2 px-2 text-center text-base text-gray-900">
          <span className="font-semibold">{details.companyName}</span> invited
          you to join them at nClarity.
        </p>
      ) : null}
      <p className="mb-6 px-2 text-center text-sm text-gray-800">
        {details?.email
          ? `Choose a password for ${details.email} to finish setting up your account.`
          : "Choose a password to finish setting up your account."}
      </p>
      <form onSubmit={onSubmit}>
        <div className="m-6 flex flex-col p-6">
          <TextField
            isFullWidth
            data-testid="invitation-password-input"
            fieldSize="medium"
            label="Password*"
            type="password"
            autoComplete="new-password"
            invalid={Boolean(form.formState.errors.password)}
            helperText={form.formState.errors.password?.message}
            disabled={acceptMutation.isLoading}
            className={clsx("mb-4 min-h-[40px] min-w-[320px]")}
            {...form.register("password")}
          />
          <TextField
            isFullWidth
            data-testid="invitation-confirm-input"
            fieldSize="medium"
            label="Confirm password*"
            type="password"
            autoComplete="new-password"
            invalid={Boolean(form.formState.errors.confirmPassword)}
            helperText={form.formState.errors.confirmPassword?.message}
            disabled={acceptMutation.isLoading}
            className={clsx("mb-4 min-h-[40px] min-w-[320px]")}
            {...form.register("confirmPassword")}
          />
          <Button
            data-testid="invitation-submit-button"
            variant="filled"
            type="submit"
            isLoading={acceptMutation.isLoading}
            disabled={acceptMutation.isLoading}
            className={clsx("bg-brand mt-4 min-w-[320px]")}
          >
            Set password and sign in
          </Button>
        </div>
      </form>
    </React.Fragment>
  );
}

export default AcceptInvitationForm;
