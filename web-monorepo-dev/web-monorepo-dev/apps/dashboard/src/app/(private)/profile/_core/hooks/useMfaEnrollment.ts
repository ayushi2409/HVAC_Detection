import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { ApiErrorResponse } from "@/core/types";
import MfaEnrollmentService, { MfaEnrollmentStart } from "../service.client";

const MFA_FACTORS_KEY = ["mfaFactors"];

type CodeFormAttributes = {
  code: string;
};

const codeValidationSchema: z.ZodType<CodeFormAttributes, z.ZodTypeDef> =
  z.object({
    code: z
      .string({ required_error: "Verification code is required" })
      .trim()
      .min(6, "Enter the 6-digit code")
      .max(8, "Enter the 6-digit code"),
  });

async function readApiErrorMessage(
  error: unknown,
  fallback: string,
): Promise<string> {
  if (error instanceof Error && "response" in error && error.response) {
    try {
      const response = error.response as Response;
      const parsed: ApiErrorResponse = await response.json();

      return Array.isArray(parsed.message)
        ? parsed.message.join(", ")
        : parsed.message;
    } catch (jsonParseError) {
      console.error("Failed to parse error response", jsonParseError);
    }
  }

  return fallback;
}

/**
 * Drives the Security section: reads the current state, walks a customer
 * through pairing an authenticator, and turns the second factor off again.
 *
 * The QR and secret exist only in component state. The backend returns them
 * once and cannot return them a second time, so leaving the flow means
 * starting a new enrollment rather than resuming this one.
 */
export default function useMfaEnrollment() {
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const queryClient = useQueryClient();
  const [enrollment, setEnrollment] = useState<MfaEnrollmentStart | null>(null);
  const [isDisabling, setIsDisabling] = useState(false);

  // Read by the unmount cleanup, which must see the latest value rather than
  // the one captured when the effect first ran.
  const pendingFactorId = useRef<string | null>(null);

  const factorsQuery = useQuery({
    queryKey: MFA_FACTORS_KEY,
    queryFn: MfaEnrollmentService.getFactors,
    retry: false,
  });

  const enrollForm = useForm({
    defaultValues: { code: "" },
    resolver: zodResolver(codeValidationSchema),
  });
  const disableForm = useForm({
    defaultValues: { code: "" },
    resolver: zodResolver(codeValidationSchema),
  });

  const { mutate: startEnrollment, ...startMutation } = useMutation({
    mutationFn: MfaEnrollmentService.startEnrollment,
    mutationKey: ["startMfaEnrollment"],
    onSuccess: (data) => {
      pendingFactorId.current = data.factorId;
      enrollForm.reset({ code: "" });
      setEnrollment(data);
    },
    onError: async (error) => {
      setFeedbackMessagesState({
        open: true,
        message: await readApiErrorMessage(
          error,
          "Unable to start two-factor setup, please try again",
        ),
        variant: "error",
      });
    },
    retry: false,
  });

  const { mutate: cancelEnrollment } = useMutation({
    mutationFn: MfaEnrollmentService.cancelEnrollment,
    mutationKey: ["cancelMfaEnrollment"],
    retry: false,
  });

  const { mutate: completeEnrollment, ...completeMutation } = useMutation({
    mutationFn: MfaEnrollmentService.completeEnrollment,
    mutationKey: ["completeMfaEnrollment"],
    onSuccess: (data) => {
      pendingFactorId.current = null;
      setEnrollment(null);
      queryClient.setQueryData(MFA_FACTORS_KEY, data);
      setFeedbackMessagesState({
        open: true,
        message: "Two-factor authentication is on",
        variant: "success",
      });
    },
    onError: async (error) => {
      enrollForm.setError("code", { message: "Incorrect or expired code" });
      setFeedbackMessagesState({
        open: true,
        message: await readApiErrorMessage(
          error,
          "Unable to verify code, please try again",
        ),
        variant: "error",
      });
    },
    retry: false,
  });

  const { mutate: disable, ...disableMutation } = useMutation({
    mutationFn: MfaEnrollmentService.disable,
    mutationKey: ["disableMfa"],
    onSuccess: (data) => {
      setIsDisabling(false);
      disableForm.reset({ code: "" });
      queryClient.setQueryData(MFA_FACTORS_KEY, data);
      setFeedbackMessagesState({
        open: true,
        message: "Two-factor authentication is off",
        variant: "success",
      });
    },
    onError: async (error) => {
      disableForm.setError("code", { message: "Incorrect or expired code" });
      setFeedbackMessagesState({
        open: true,
        message: await readApiErrorMessage(
          error,
          "Unable to turn off two-factor authentication, please try again",
        ),
        variant: "error",
      });
    },
    retry: false,
  });

  const abandonEnrollment = useCallback(() => {
    const factorId = pendingFactorId.current;

    if (!factorId) return;

    pendingFactorId.current = null;
    cancelEnrollment({ factorId });
  }, [cancelEnrollment]);

  const onCancelEnrollment = useCallback(() => {
    abandonEnrollment();
    setEnrollment(null);
    enrollForm.reset({ code: "" });
  }, [abandonEnrollment, enrollForm]);

  // Leaving the page mid-setup discards the factor. A closed tab cannot run
  // this, which is why the backend also clears an unconfirmed factor when the
  // next enrollment starts.
  useEffect(() => abandonEnrollment, [abandonEnrollment]);

  const onSubmitEnrollment = enrollForm.handleSubmit((data) => {
    if (!enrollment) return;

    completeEnrollment({
      challengeId: enrollment.challengeId,
      code: data.code,
    });
  });

  const onSubmitDisable = disableForm.handleSubmit((data) => {
    const factorId = factorsQuery.data?.factors[0]?.factorId;

    if (!factorId) return;

    disable({ factorId, code: data.code });
  });

  return {
    factorsQuery,
    enrollment,
    enrollForm,
    disableForm,
    isDisabling,
    isStarting: startMutation.isLoading,
    isVerifying: completeMutation.isLoading,
    isRemoving: disableMutation.isLoading,
    onStartEnrollment: () => startEnrollment(),
    onCancelEnrollment,
    onSubmitEnrollment,
    onSubmitDisable,
    onStartDisable: () => setIsDisabling(true),
    onCancelDisable: () => {
      setIsDisabling(false);
      disableForm.reset({ code: "" });
    },
  };
}
