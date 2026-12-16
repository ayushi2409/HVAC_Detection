import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";

import { broadcastMessagesQueryKeys } from "../../queries/getAllMessages";
import BroadcastMessagesService from "../services/client";

export function useDeleteMessage() {
  const queryClient = useQueryClient();
  const toastId = useRef<string | number>();

  return useMutation({
    mutationFn: (messageId: string) =>
      BroadcastMessagesService.deleteMessage(messageId),
    onSuccess: () => {
      toast.success("Broadcast message deleted successfully", {
        id: toastId.current,
      });
      queryClient.invalidateQueries({
        queryKey: broadcastMessagesQueryKeys.listAll(),
      });
    },
    onError: () => {
      toast.error("Failed to delete broadcast message", {
        id: toastId.current,
      });
    },
  });
}
