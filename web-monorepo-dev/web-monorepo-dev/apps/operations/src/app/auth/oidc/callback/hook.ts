"use client";

import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import { AxiosResponse } from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { setAuthCookie } from "../../../../core/auth-cookie";
import { useGetMeQuery } from "../../../../core/queries/useGetMeQuery";
import AuthService from "../../../../core/services/auth.client";
import { userStore } from "../../../../core/stores/user";

/**
 * Map an OIDC callback failure to the `?error=<code>` the login page turns
 * into copy. Tokens never appear in URLs — only these stable codes do.
 */
function failureCode(response?: AxiosResponse<{ code?: string }>): string {
  if (!response || response.status === 503) {
    // Google or the Directory API is down/unconfigured — a retryable
    // outage, never "not a member".
    return "oidc_unavailable";
  }

  switch (response.data.code) {
    case "invalid_oidc_state":
      // The signed state outlived its 10 minutes (or was forged) — the fix
      // is simply restarting the flow.
      return "oidc_state_expired";
    case "staff_account_not_managed":
    case "staff_not_in_authorized_group":
      return response.data.code;
    default:
      return "oidc_failed";
  }
}

/**
 * Completes the staff Google sign-in (hub-006 US3): forwards the `code` +
 * `state` Google appended to the redirect URI to the API callback, then
 * stores the returned session exactly like the legacy login did — the
 * session JWT contract is unchanged, downstream code doesn't care how it
 * was minted.
 */
export function useOidcCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [canGetMe, setCanGetMe] = useState(false);
  const toastId = useRef<string | number>("");
  const startedRef = useRef(false);

  useGetMeQuery({
    enabled: canGetMe,
    onSuccess: (response) => {
      localStorage.setItem("current_user", JSON.stringify(response.data));

      userStore.setState(() => ({
        isAuthenticated: true,
        data: response.data,
      }));

      toast.success("Logged in successfully", {
        id: toastId.current,
      });
      router.push("/users");
    },
    onError: () => {
      localStorage.removeItem("current_user");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      userStore.setState(() => ({
        isAuthenticated: false,
        data: undefined,
      }));

      toast.dismiss(toastId.current);
      router.replace("/auth/login?error=oidc_failed");
    },
  });

  const { mutate: complete } = useMutation(
    AuthService.completeStaffOidcSignIn,
    {
      mutationKey: ["oidc-callback"],
      onMutate: () => {
        toastId.current = toast.loading("Logging you in...");
      },
      onSuccess: (response) => {
        localStorage.setItem("accessToken", response.data.accessToken);
        localStorage.setItem("refreshToken", response.data.refreshToken);

        setAuthCookie(response.data.accessToken);

        setCanGetMe(true);
      },
      onError: ({ response }: { response?: AxiosResponse }) => {
        localStorage.removeItem("current_user");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");

        toast.dismiss(toastId.current);
        router.replace(`/auth/login?error=${failureCode(response)}`);
      },
      retry: false,
    },
  );

  useEffect(() => {
    // The exchange must run exactly once: an authorization code is
    // single-use, and React strict mode double-invokes effects in dev.
    if (startedRef.current) {
      return;
    }

    startedRef.current = true;

    const code = searchParams.get("code");
    const state = searchParams.get("state");

    if (!code || !state) {
      router.replace("/auth/login?error=oidc_failed");

      return;
    }

    complete({ code, state });
  }, [searchParams, complete, router]);
}
