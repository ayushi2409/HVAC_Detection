import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@nclarityai/contracts";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useSyncExternalStore } from "use-sync-external-store/shim";
import { z } from "zod";

import queryClient from "@/config/queryClient";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { useGetAllEquipmentQuery } from "@/core/queries/equipment.queries";
import { AlertsService } from "@/core/services/alerts.service";
import { scoreCardStore } from "./scoreCardStore";

export function useActionsAndRecommendations() {
  const [shouldShowInput, setShouldShowInput] = useState(false);
  const { data } = useSyncExternalStore(
    scoreCardStore.subscribe,
    scoreCardStore.getState,
  );
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const equipmentQuery = useGetAllEquipmentQuery();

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

  const equipment = equipmentQuery.data?.data.find(
    (equipment) => equipment.id === data?.equipmentId,
  );

  const shareMutation = useMutation<Alert, AxiosError, string>({
    mutationFn: (email) =>
      AlertsService.shareAllAlerts(equipment?.id ?? "", email),
    mutationKey: ["shareAlerts"],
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
      queryClient.invalidateQueries({
        predicate: (query) => {
          return (
            query.queryKey.includes("alerts") ||
            query.queryKey.includes("buildings")
          );
        },
      });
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
    shareMutation.mutate(data.email);
  });

  return {
    shouldShowInput,
    setShouldShowInput,
    form,
    onSubmit,
    equipment,
  };
}
