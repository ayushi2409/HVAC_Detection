import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { ApiErrorResponse } from "@/core/types";
import ResetPasswordService from "../service.client";

type ResetPasswordFormAttributes = {
  newPassword: string;
  confirmPassword: string;
};

const resetValidationSchema: z.ZodType<
  ResetPasswordFormAttributes,
  z.ZodTypeDef
> = z
  .object({
    newPassword: z
      .string({ required_error: "Password is required" })
      .min(8, "Password must be at least 8 characters"),
    confirmPassword: z
      .string({ required_error: "Please confirm your password" })
      .min(8, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/**
 * Completes a WorkOS password reset for the dashboard (hub-006 US1 scenario 3).
 * The single-use `token` comes from the recovery email link (`?token=`) and is
 * passed straight through to the backend — held only in this component and
 * never persisted. nClarity never reads or writes a stored password; WorkOS
 * owns the credential (FR-005).
 */
export default function useResetPassword() {
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const form = useForm({
    defaultValues: { newPassword: "", confirmPassword: "" },
    resolver: zodResolver(resetValidationSchema),
  });

  const mutation = useMutation({
    mutationFn: (newPassword: string) =>
      ResetPasswordService.completeReset({ resetToken: token, newPassword }),
    mutationKey: ["completeReset"],
    onMutate: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Updating your password...",
        variant: "info",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Your password has been updated. Please sign in.",
        variant: "success",
      });

      router.push("/login");
    },
    onError: async (error) => {
      // The backend returns a stable `code` (message is display-fallback only);
      // the frontend owns the copy per code. Codes:
      //   password_too_weak        -> WorkOS rejected the new password's
      //                               strength/length (token was valid); show
      //                               its reasons/suggestions inline.
      //   reset_token_invalid      -> bad/expired/used link.
      //   identity_provider_...    -> provider outage (retryable).
      let code: string | undefined;
      let details: ApiErrorResponse["details"];

      if (error instanceof Error && "response" in error && error.response) {
        try {
          const errorParsed: ApiErrorResponse = await (
            error.response as Response
          ).json();

          code = errorParsed.code;
          details = errorParsed.details;
        } catch (jsonParseError) {
          console.error("Failed to parse error response", jsonParseError);
        }
      }

      if (code === "password_too_weak") {
        // Attach WorkOS's own reason (+ a suggestion) to the password field so
        // the user fixes the password instead of looping on "request new link".
        const reason = details?.reasons?.[0] ?? "This password is too weak.";
        const suggestion = details?.suggestions?.[0];

        form.setError("newPassword", {
          message: suggestion ? `${reason} ${suggestion}` : reason,
        });
        setFeedbackMessagesState({
          open: true,
          message: "Please choose a stronger password.",
          variant: "error",
        });

        return;
      }

      const message =
        code === "reset_token_invalid"
          ? "This reset link is invalid or has expired. Please request a new one."
          : "We couldn't reset your password. Please try again shortly.";

      setFeedbackMessagesState({
        open: true,
        message,
        variant: "error",
      });
    },
    retry: false,
  });

  const onSubmit = form.handleSubmit((data: ResetPasswordFormAttributes) => {
    mutation.mutate(data.newPassword);
  });

  return {
    form,
    mutation,
    onSubmit,
    hasToken: Boolean(token),
  };
}
