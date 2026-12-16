import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { BroadcastMessage } from "@nclarityai/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { useParams, useRouter } from "next/navigation";
import { useRef } from "react";
import { useForm } from "react-hook-form";

import { broadcastMessagesQueryKeys } from "../../queries/getAllMessages";
import BroadcastMessagesService from "../services/client";
import { useShowMessagePreviewStore } from "../store";
import {
  BroadcastMessageSchema,
  type BroadcastMessageFormValues,
} from "../validations/messageSchema";

export function useBroadcastMessage(message?: BroadcastMessage) {
  const params = useParams<{ messageId: string }>();
  const messageQuery = useQuery({
    queryKey: broadcastMessagesQueryKeys.detail(params.messageId),
    queryFn: () => BroadcastMessagesService.getOneMessage(params.messageId),
    initialData: message,
  });

  const queryClient = useQueryClient();
  const toastId = useRef<string | number>();
  const router = useRouter();

  const form = useForm<BroadcastMessageFormValues>({
    resolver: zodResolver(BroadcastMessageSchema),
    defaultValues: async () => {
      if (messageQuery.data) {
        return {
          title: messageQuery.data.title,
          severity: messageQuery.data.severity,
          channel: messageQuery.data.channel,
          scheduleStartAt: DateTime.fromISO(
            messageQuery.data.scheduleStartAt as unknown as string,
          ).toFormat("yyyy-MM-dd"),
          scheduleEndAt: DateTime.fromISO(
            messageQuery.data.scheduleEndAt as unknown as string,
          ).toFormat("yyyy-MM-dd"),
          message: messageQuery.data.message,
        };
      }

      return {
        title: "",
        severity: "",
        channel: "",
        scheduleStartAt: "",
        scheduleEndAt: "",
        message: "",
      };
    },
  });

  const addMutation = useMutation({
    mutationFn: BroadcastMessagesService.addMessage,
    onMutate: () => {
      toastId.current = toast.info("Adding broadcast message...");
    },
    onSuccess: () => {
      toast.success("Broadcast message added successfully", {
        id: toastId.current,
      });

      useShowMessagePreviewStore.setState({
        shouldShow: false,
      });

      queryClient.invalidateQueries({
        queryKey: broadcastMessagesQueryKeys.listAll(),
      });

      router.push("/broadcast-messages");
    },
    onError: () => {
      toast.error("Failed to add broadcast message", {
        id: toastId.current,
      });
    },
  });

  const editMutation = useMutation({
    mutationFn: ({
      messageId,
      message,
    }: {
      messageId: string;
      message: BroadcastMessageFormValues;
    }) => BroadcastMessagesService.editMessage(messageId, message),
    onMutate: () => {
      toastId.current = toast.info("Editing broadcast message...");
    },
    onSuccess: () => {
      toast.success("Broadcast message edited successfully", {
        id: toastId.current,
      });

      useShowMessagePreviewStore.setState({
        shouldShow: false,
      });

      queryClient.invalidateQueries({
        queryKey: broadcastMessagesQueryKeys.listAll(),
      });
      queryClient.invalidateQueries({
        queryKey: broadcastMessagesQueryKeys.detail(params.messageId),
      });

      router.push("/broadcast-messages");
    },
    onError: () => {
      toast.error("Failed to edit broadcast message", {
        id: toastId.current,
      });
    },
  });

  const onSubmit = (data: BroadcastMessageFormValues) => {
    const startUtc = DateTime.fromFormat(data.scheduleStartAt, "yyyy-MM-dd");
    const endUtc = DateTime.fromFormat(data.scheduleEndAt, "yyyy-MM-dd");

    if (params.messageId) {
      editMutation.mutate({
        messageId: params.messageId,
        message: {
          ...data,
          scheduleStartAt: startUtc.toISO({
            includeOffset: false,
          }),
          scheduleEndAt: endUtc.toISO({
            includeOffset: false,
          }),
        },
      });
    } else {
      addMutation.mutate({
        ...data,
        scheduleStartAt: startUtc.toISO({
          includeOffset: false,
        }),
        scheduleEndAt: endUtc.toISO({
          includeOffset: false,
        }),
      });
    }
  };

  return {
    form,
    addMutation,
    toastId,
    onSubmit,
  };
}
