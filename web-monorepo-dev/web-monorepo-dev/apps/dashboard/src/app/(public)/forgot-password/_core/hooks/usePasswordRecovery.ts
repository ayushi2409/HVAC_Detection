import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import RecoveryService from "../service.client";

type RecoveryFormAttributes = {
  email: string;
};

const recoveryValidationSchema: z.ZodType<
  RecoveryFormAttributes,
  z.ZodTypeDef
> = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .min(3, "Email is required")
    .email("Invalid email"),
});

// Shown on any successful request. Deliberately identical whether or not the
// account exists so the response can never be used to enumerate accounts
// (FR-005 / customer-auth negative contract). The backend enforces the same by
// always returning `{ recoveryRequested: true }`.
const NEUTRAL_CONFIRMATION =
  "If an account exists for that email, we've sent password reset instructions.";

/**
 * WorkOS-driven password recovery for the dashboard. Requests are backend-
 * mediated (`/recovery`); nClarity never reads or writes a stored password.
 */
export default function usePasswordRecovery() {
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const [submitted, setSubmitted] = useState(false);
  const searchParams = useSearchParams();

  const form = useForm({
    // Carried over when the login page sends a migrated user here, so they do
    // not retype the address they just entered.
    defaultValues: { email: searchParams.get("email") ?? "" },
    resolver: zodResolver(recoveryValidationSchema),
  });

  const mutation = useMutation({
    mutationFn: RecoveryService.requestRecovery,
    mutationKey: ["requestRecovery"],
    onSuccess: () => {
      setSubmitted(true);
      setFeedbackMessagesState({
        open: true,
        message: NEUTRAL_CONFIRMATION,
        variant: "success",
      });
    },
    onError: () => {
      // A failure here is about the service (e.g. WorkOS unreachable → 503),
      // not the account — surface a service error, never fall back to a local
      // credential path (FR-030) and never confirm/deny the account.
      setFeedbackMessagesState({
        open: true,
        message:
          "Password recovery is temporarily unavailable. Please try again shortly.",
        variant: "error",
      });
    },
    retry: false,
  });

  const onSubmit = form.handleSubmit((data: RecoveryFormAttributes) => {
    mutation.mutate(data.email);
  });

  return {
    form,
    mutation,
    onSubmit,
    submitted,
    confirmationMessage: NEUTRAL_CONFIRMATION,
  };
}
