"use client";

import { Button, TextButton, TextField } from "@nclarity/ui";
import clsx from "classnames";
import React from "react";

import useMfaChallenge from "../hooks/useMfaChallenge";

type MfaChallengeFormProps = {
  challengeId: string;
  onCancel: () => void;
};

/**
 * Client island for the MFA step of `/login`. Rendered inside the server card +
 * logo. The heading/description live here (not on the server) because they only
 * appear once the in-memory `challengeId` exists — MFA is deliberately never a
 * separate route, so the challenge is never exposed in the URL.
 */
function MfaChallengeForm({ challengeId, onCancel }: MfaChallengeFormProps) {
  const { form, mfaMutation, onSubmit } = useMfaChallenge(challengeId);

  return (
    <React.Fragment>
      <h1 className="py-2 text-center text-xl">Two-factor verification</h1>
      <p className="mb-4 mt-2 px-2 text-center text-sm text-gray-800">
        Enter the verification code from your authenticator app to finish
        signing in.
      </p>
      <form onSubmit={onSubmit}>
        <div className="m-6 flex flex-col p-6">
          <TextField
            isFullWidth
            data-testid="mfa-code-input"
            fieldSize="medium"
            label="Verification code*"
            inputMode="numeric"
            autoComplete="one-time-code"
            invalid={Boolean(form.formState.errors.code)}
            helperText={form.formState.errors.code?.message}
            disabled={mfaMutation.isLoading}
            className={clsx("mb-4 min-h-[40px] min-w-[320px]")}
            {...form.register("code")}
          />
          <Button
            data-testid="mfa-verify-button"
            variant="filled"
            type="submit"
            isLoading={mfaMutation.isLoading}
            disabled={mfaMutation.isLoading}
            className={clsx("bg-brand mt-4 min-w-[320px]")}
          >
            Verify
          </Button>
          <div className="mt-4 flex justify-center">
            <TextButton
              type="button"
              variant="outlined"
              size="small"
              data-testid="mfa-back-button"
              onClick={onCancel}
            >
              Back to sign in
            </TextButton>
          </div>
        </div>
      </form>
    </React.Fragment>
  );
}

export default MfaChallengeForm;
