import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@nclarityai/contracts";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useFeedbackMessagesContext } from "../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { AlertsService } from "../../../core/services/alerts.service";

/** `ids` defaults to what the insight modal puts in the URL. */
export const useSendEmail = (ids?: { equipmentId?: string }) => {
  const [shouldShowInput, setShouldShowInput] = useState(false);
  const searchParams = useSearchParams();
  const equipmentId = ids?.equipmentId ?? searchParams.get("equipmentId");
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();

  const form = useForm({
    resolver: zodResolver(
      z.object({
        email: z.string().email(),
      }),
    ),
    defaultValues: {
      email: "",
    },
  });

  const sendEmailAlertMutation = useMutation<Alert, AxiosError, string>({
    mutationFn: (email) =>
      AlertsService.shareAllAlerts(equipmentId ?? "", email),
    mutationKey: ["sendEmail"],
    onMutate: () => {
      setFeedbackMessagesState({
        message: "Sending email...",
        variant: "info",
        open: true,
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        message: "Email sent!",
        variant: "success",
        open: true,
      });
      form.reset();
      setShouldShowInput(!shouldShowInput);
    },
    onError: (error) => {
      console.error("error", error);
      setFeedbackMessagesState({
        message: "Unable to send message, please try again later.",
        variant: "error",
        open: true,
      });
    },
  });

  const onSubmit = form.handleSubmit((data) => {
    sendEmailAlertMutation.mutate(data.email);
  });

  return {
    form,
    onSubmit,
    sendEmailAlertMutation,
    shouldShowInput,
    setShouldShowInput,
  };
};
