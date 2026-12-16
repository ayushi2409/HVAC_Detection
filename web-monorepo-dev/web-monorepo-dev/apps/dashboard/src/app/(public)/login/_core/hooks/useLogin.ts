import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { ApiErrorResponse } from "@/core/types";
import { setTokenCookie } from "@/utils/cookie";
import LoginService, { isMfaChallenge } from "../service.client";

type LoginFormAttributes = {
  password: string;
  username: string;
};

const loginValidationSchema: z.ZodType<LoginFormAttributes, z.ZodTypeDef> =
  z.object({
    username: z
      .string({
        required_error: "Email is required",
      })
      .min(3, "Email is required")
      .email("Invalid email"),
    password: z
      .string({
        required_error: "Password is required",
      })
      .min(3, "Password is required"),
  });

export default function useLogin(redirectTo?: string) {
  const { setShouldGetMe } = useAuthenticationContext();
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const router = useRouter();

  // Held in memory only: `challengeId` is a single-use credential for
  // completing MFA. It must never be persisted (cookie/localStorage/URL), and
  // is intentionally lost on refresh — the user simply re-enters credentials.
  const [mfaChallengeId, setMfaChallengeId] = useState<string | null>(null);

  const { mutate, ...loginMutation } = useMutation({
    mutationFn: LoginService.authenticateUser,
    mutationKey: ["authenticateUser"],
    onMutate: () => {
      setShouldGetMe(false);
      setFeedbackMessagesState({
        open: true,
        message: "Logging you in...",
        variant: "info",
      });
    },
    onSuccess: (response) => {
      // WorkOS may require a second factor before a session is minted. In that
      // case no tokens are returned — hand off to the MFA step instead.
      if (isMfaChallenge(response.data)) {
        setMfaChallengeId(response.data.challengeId);
        setFeedbackMessagesState({
          open: true,
          message: "Enter your verification code to continue",
          variant: "info",
        });

        return;
      }

      setTokenCookie(response.data);
      setShouldGetMe(true);
      setFeedbackMessagesState({
        open: true,
        message: "Logged in successfully",
        variant: "success",
      });

      router.push(redirectTo ?? "/equipment");
    },
    onError: async (error) => {
      let message = "Unable to login, please try again";
      let code: string | undefined;

      if (error instanceof Error && "response" in error && error.response) {
        try {
          const response = error.response as Response;
          const errorParsed: ApiErrorResponse = await response.json();

          message = Array.isArray(errorParsed.message)
            ? errorParsed.message.join(", ")
            : errorParsed.message;
          code = errorParsed.code;
        } catch (jsonParseError) {
          console.error("Failed to parse error response", jsonParseError);
        }
      }

      // The account must reset before it can sign in (hub-006 US5). Calling
      // that "incorrect" would send the user round in circles, because no
      // password can work. Hand off to the reset flow, which explains the
      // situation on the page itself, and carry the email across.
      if (code === "password_setup_required") {
        const email = encodeURIComponent(form.getValues("username"));

        // Clear the "Logging you in..." toast. The reset page explains the
        // rest, so a second message on top of it would only add noise.
        setFeedbackMessagesState({ open: false, message: "", variant: "info" });

        router.push(
          `/forgot-password?email=${email}&reason=password_reset_required`,
        );

        return;
      }

      form.setError("username", {
        message: "Incorrect email or password",
      });

      form.setError("password", {
        message: "Incorrect email or password",
      });

      setFeedbackMessagesState({
        open: true,
        message,
        variant: "error",
      });
    },
    retry: false,
  });

  const form = useForm({
    defaultValues: { username: "", password: "" },
    resolver: zodResolver(loginValidationSchema),
  });

  const onSubmit = form.handleSubmit((data: LoginFormAttributes) => {
    mutate(data);
  });

  // Return to the credentials step, discarding the in-memory challenge.
  const cancelMfa = () => setMfaChallengeId(null);

  return {
    form,
    loginMutation,
    onSubmit,
    mfaChallengeId,
    cancelMfa,
  };
}
