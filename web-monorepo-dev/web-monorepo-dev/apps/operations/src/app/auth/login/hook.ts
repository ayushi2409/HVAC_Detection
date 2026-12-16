"use client";

import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import AuthService from "../../../core/services/auth.client";

/**
 * Copy for the machine-readable failure codes the OIDC flow can surface
 * (hub-006 staff-auth contract; the callback page redirects here with
 * `?error=<code>`). The frontend owns the wording.
 */
const OIDC_ERROR_COPY: Record<string, string> = {
  oidc_state_expired: "Your sign-in attempt expired. Please try again.",
  staff_account_not_managed:
    "That Google account isn't managed by nClarity. Sign in with your @nclarity.com Google account.",
  staff_not_in_authorized_group:
    "Your account isn't authorized for Operations. Ask an administrator to add you to the operations group.",
  oidc_unavailable:
    "Google sign-in is temporarily unavailable. Please try again shortly.",
  oidc_failed: "We couldn't complete your sign-in. Please try again.",
};

export function useOidcLogin() {
  const searchParams = useSearchParams();
  const errorCode = searchParams.get("error");
  const loginError = errorCode
    ? OIDC_ERROR_COPY[errorCode] ?? OIDC_ERROR_COPY.oidc_failed
    : undefined;

  const { mutate: signIn, ...signInMutation } = useMutation(
    AuthService.startStaffOidcSignIn,
    {
      mutationKey: ["oidc-start"],
      onSuccess: (response) => {
        // The consent URL already embeds state + PKCE — nothing is held
        // client-side between start and callback, just navigate.
        window.location.assign(response.data.authorizationUrl);
      },
      onError: () => {
        toast.error(OIDC_ERROR_COPY.oidc_unavailable);
      },
      retry: false,
    },
  );

  return {
    signIn,
    signInMutation,
    loginError,
  };
}
