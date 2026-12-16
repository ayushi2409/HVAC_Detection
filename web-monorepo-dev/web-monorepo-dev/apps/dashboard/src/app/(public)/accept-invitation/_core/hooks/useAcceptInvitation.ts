import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { ApiErrorResponse } from "@/core/types";
import { setTokenCookie } from "@/utils/cookie";
import AcceptInvitationService from "../service.client";

type AcceptInvitationFormAttributes = {
  password: string;
  confirmPassword: string;
};

const acceptValidationSchema: z.ZodType<
  AcceptInvitationFormAttributes,
  z.ZodTypeDef
> = z
  .object({
    password: z
      .string({ required_error: "Password is required" })
      .min(8, "Password must be at least 8 characters"),
    confirmPassword: z
      .string({ required_error: "Please confirm your password" })
      .min(8, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

async function readErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && "response" in error && error.response) {
    try {
      const response = error.response as Response;
      const parsed: ApiErrorResponse = await response.json();

      return Array.isArray(parsed.message)
        ? parsed.message.join(", ")
        : parsed.message;
    } catch {
      return fallback;
    }
  }

  return fallback;
}

export default function useAcceptInvitation() {
  const { setShouldGetMe } = useAuthenticationContext();
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const router = useRouter();
  const searchParams = useSearchParams();
  const invitationToken = searchParams.get("token") ?? "";

  const invitation = useQuery({
    queryKey: ["invitation", invitationToken],
    queryFn: () => AcceptInvitationService.read(invitationToken),
    enabled: Boolean(invitationToken),
    retry: false,
  });

  const form = useForm({
    defaultValues: { password: "", confirmPassword: "" },
    resolver: zodResolver(acceptValidationSchema),
  });

  const { mutate, ...acceptMutation } = useMutation({
    mutationFn: (password: string) =>
      AcceptInvitationService.accept({ invitationToken, password }),
    mutationKey: ["acceptInvitation"],
    onMutate: () => {
      setShouldGetMe(false);
      setFeedbackMessagesState({
        open: true,
        message: "Setting up your account...",
        variant: "info",
      });
    },
    onSuccess: (response) => {
      setTokenCookie(response.data);
      setShouldGetMe(true);
      setFeedbackMessagesState({
        open: true,
        message: "Welcome to nClarity",
        variant: "success",
      });

      router.push("/equipment");
    },
    onError: async (error) => {
      const message = await readErrorMessage(
        error,
        "Unable to set your password, please try again",
      );

      form.setError("password", { message });
      setFeedbackMessagesState({ open: true, message, variant: "error" });
    },
    retry: false,
  });

  const onSubmit = form.handleSubmit((data: AcceptInvitationFormAttributes) => {
    mutate(data.password);
  });

  return {
    form,
    invitation,
    acceptMutation,
    onSubmit,
    hasToken: Boolean(invitationToken),
  };
}
