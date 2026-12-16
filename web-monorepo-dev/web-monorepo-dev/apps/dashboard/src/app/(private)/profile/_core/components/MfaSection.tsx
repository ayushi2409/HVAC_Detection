"use client";

import { Badge, Button, TextButton, TextField } from "@nclarity/ui";
import { TrashIcon } from "@heroicons/react/24/outline";
import React from "react";

import useMfaEnrollment from "../hooks/useMfaEnrollment";
import {
  SettingsCard,
  SettingsRow,
  SettingsSectionHeader,
} from "./SettingsRow";

/**
 * Second-factor settings for the signed-in customer (hub-006 FR-002 / US1
 * scenario 2).
 *
 * The QR arrives as a data URL, so it renders in a plain `<img>` and the
 * dashboard carries no QR library.
 */
export function MfaSection() {
  const {
    factorsQuery,
    enrollment,
    enrollForm,
    disableForm,
    isDisabling,
    isStarting,
    isVerifying,
    isRemoving,
    onStartEnrollment,
    onCancelEnrollment,
    onSubmitEnrollment,
    onSubmitDisable,
    onStartDisable,
    onCancelDisable,
  } = useMfaEnrollment();

  const enrolled = factorsQuery.data?.enrolled ?? false;

  return (
    <section data-testid="mfa-section">
      <SettingsSectionHeader
        title="Multi-factor authentication"
        description="Ask for a code from your authenticator app each time you sign in."
      />

      <SettingsCard>
        {factorsQuery.isLoading ? (
          <p className="px-4 py-2.5 text-sm text-gray-500">
            Checking your settings...
          </p>
        ) : null}

        {factorsQuery.isError ? (
          <p
            className="px-4 py-2.5 text-sm text-red-700"
            data-testid="mfa-load-error"
          >
            We could not read your security settings. Please refresh the page.
          </p>
        ) : null}

        {factorsQuery.isSuccess ? (
          <SettingsRow
            isLast
            label="Authenticator app"
            action={
              <React.Fragment>
                {!enrolled && !enrollment ? (
                  <Button
                    data-testid="mfa-start-button"
                    variant="filled"
                    type="button"
                    size="small"
                    isLoading={isStarting}
                    disabled={isStarting}
                    className="bg-brand"
                    onClick={onStartEnrollment}
                  >
                    Set up
                  </Button>
                ) : null}

                {enrolled && !isDisabling ? (
                  <Button
                    data-testid="mfa-disable-button"
                    variant="outlined"
                    type="button"
                    size="small"
                    onClick={onStartDisable}
                  >
                    <TrashIcon className="size-4" />
                    Remove factor
                  </Button>
                ) : null}
              </React.Fragment>
            }
          >
            <Badge
              data-testid="mfa-state"
              color={enrolled ? "emerald" : "zinc"}
              className="inline-flex"
            >
              {enrolled ? "Configured" : "Not configured"}
            </Badge>
          </SettingsRow>
        ) : null}

        {!enrolled && enrollment ? (
          <form
            className="border-t border-gray-100 px-4 py-3"
            onSubmit={onSubmitEnrollment}
          >
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              <img
                data-testid="mfa-qr-code"
                src={enrollment.qrCode}
                alt="Scan this code with your authenticator app"
                className="size-32 shrink-0 rounded border border-gray-200"
              />

              <div className="min-w-0 flex-1">
                <p className="mt-0 text-sm text-gray-800">
                  Scan this code with your authenticator app, then enter the
                  6-digit code it shows.
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Cannot scan it? Enter this key instead:{" "}
                  <code
                    data-testid="mfa-secret"
                    className="break-all font-mono"
                  >
                    {enrollment.secret}
                  </code>
                </p>

                <TextField
                  isFullWidth
                  data-testid="mfa-enroll-code-input"
                  fieldSize="small"
                  margin="dense"
                  aria-label="Verification code"
                  placeholder="000000"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  invalid={Boolean(enrollForm.formState.errors.code)}
                  helperText={enrollForm.formState.errors.code?.message}
                  disabled={isVerifying}
                  className="mt-3 w-40"
                  {...enrollForm.register("code")}
                />

                <div className="mt-3 flex flex-row items-center gap-3">
                  <Button
                    data-testid="mfa-enroll-verify-button"
                    variant="filled"
                    type="submit"
                    size="small"
                    isLoading={isVerifying}
                    disabled={isVerifying}
                  >
                    Verify and turn on
                  </Button>
                  <TextButton
                    type="button"
                    variant="outlined"
                    size="small"
                    data-testid="mfa-enroll-cancel-button"
                    onClick={onCancelEnrollment}
                  >
                    Cancel
                  </TextButton>
                </div>
              </div>
            </div>
          </form>
        ) : null}

        {enrolled && isDisabling ? (
          <form
            className="border-t border-gray-100 px-4 py-3"
            onSubmit={onSubmitDisable}
          >
            <p className="text-sm text-gray-800">
              Enter a current code from your authenticator app to remove this
              factor.
            </p>

            <TextField
              isFullWidth
              data-testid="mfa-disable-code-input"
              fieldSize="small"
              aria-label="Verification code"
              placeholder="000000"
              inputMode="numeric"
              autoComplete="one-time-code"
              invalid={Boolean(disableForm.formState.errors.code)}
              helperText={disableForm.formState.errors.code?.message}
              disabled={isRemoving}
              className="mt-3 w-40"
              {...disableForm.register("code")}
            />

            <div className="mt-3 flex flex-row items-center gap-3">
              <Button
                data-testid="mfa-disable-confirm-button"
                variant="filled"
                type="submit"
                size="small"
                isLoading={isRemoving}
                disabled={isRemoving}
                className="bg-brand"
              >
                Remove factor
              </Button>
              <TextButton
                type="button"
                variant="outlined"
                size="small"
                data-testid="mfa-disable-cancel-button"
                onClick={onCancelDisable}
              >
                Keep it on
              </TextButton>
            </div>
          </form>
        ) : null}
      </SettingsCard>
    </section>
  );
}

export default MfaSection;
