import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { ApiErrorResponse } from "@/core/types";
import { setTokenCookie } from "@/utils/cookie";
import LoginService from "../service.client";

type MfaFormAttributes = {
  code: string;
};

const mfaValidationSchema: z.ZodType<MfaFormAttributes, z.ZodTypeDef> =
  z.object({
    code: z
      .string({ required_error: "Verification code is required" })
      .trim()
      .min(6, "Enter the 6-digit code")
      .max(8, "Enter the 6-digit code"),
  });

/**
 * Second step of the WorkOS-backed sign-in. Takes the in-memory `challengeId`
 * produced by the login step and exchanges a one-time code for the nClarity
 * session pair — persisted exactly as a direct password login would be.
 */
export default function useMfaChallenge(challengeId: string) {
  const { setShouldGetMe } = useAuthenticationContext();
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const router = useRouter();

  const form = useForm({
    defaultValues: { code: "" },
    resolver: zodResolver(mfaValidationSchema),
  });

  const { mutate, ...mfaMutation } = useMutation({
    mutationFn: (code: string) => LoginService.verifyMfa({ challengeId, code }),
    mutationKey: ["verifyMfa"],
    onMutate: () => {
      setShouldGetMe(false);
      setFeedbackMessagesState({
        open: true,
        message: "Verifying your code...",
        variant: "info",
      });
    },
    onSuccess: (response) => {
      setTokenCookie(response.data);
      setShouldGetMe(true);
      setFeedbackMessagesState({
        open: true,
        message: "Logged in successfully",
        variant: "success",
      });

      router.push("/equipment");
    },
    onError: async (error) => {
      let message = "Unable to verify code, please try again";

      if (error instanceof Error && "response" in error && error.response) {
        try {
          const response = error.response as Response;
          const errorParsed: ApiErrorResponse = await response.json();

          message = Array.isArray(errorParsed.message)
            ? errorParsed.message.join(", ")
            : errorParsed.message;
        } catch (jsonParseError) {
          console.error("Failed to parse error response", jsonParseError);
        }
      }

      form.setError("code", {
        message: "Incorrect or expired code",
      });

      setFeedbackMessagesState({
        open: true,
        message,
        variant: "error",
      });
    },
    retry: false,
  });

  const onSubmit = form.handleSubmit((data: MfaFormAttributes) => {
    mutate(data.code);
  });

  return {
    form,
    mfaMutation,
    onSubmit,
  };
}
