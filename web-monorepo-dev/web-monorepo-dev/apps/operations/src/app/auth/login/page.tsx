"use client";

import { Button, ErrorAlert } from "@nclarity/ui";
import { Suspense } from "react";

import { useOidcLogin } from "./hook";

/**
 * Staff sign in with their company Google identity only (hub-006 US3 /
 * FR-010) — there is deliberately no password form here anymore. This
 * Google entry point is OPERATIONS-only: the customer dashboard keeps its
 * email/password + WorkOS flow (FR-003's negative contract).
 */
function LoginContent() {
  const { signIn, signInMutation, loginError } = useOidcLogin();

  return (
    <div className="my-12 w-full px-6 sm:max-w-md">
      <h2 className="p-2 text-center">Welcome to Operations!</h2>
      {loginError ? <ErrorAlert>{loginError}</ErrorAlert> : null}
      <p className="p-2 text-center">
        Sign in with your nClarity Google account.
      </p>
      <Button
        isFullWidth
        variant="filled"
        disabled={signInMutation.isLoading}
        onClick={() => signIn()}
      >
        Sign in with Google
      </Button>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}
